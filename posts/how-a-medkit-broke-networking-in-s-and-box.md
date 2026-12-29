---
title: How a medkit broke networking in s&box
date: 2026-12-29
description: RPCs worked, but nothing else did.
image: assets/img/blog/medkit-preview.png
---

## Introduction

At the end of October someone made an [issue](https://github.com/Facepunch/sbox-public/issues/12229) saying his game had been unplayable on dedicated servers since the last s&box update. Players could join and RPCs worked both ways, but the server never saw anyone move and `[Sync]` values never changed.

So you could be stood right in front of the bank and the server would refuse your deposit, because it thought you were somewhere else.

![You see yourself next to the bank, the server sees you on the other side of the map](../assets/img/blog/medkit-bank.png)

## It worked fine for me

I ran his game on a dedicated server on Windows, gave myself some money, walked over to the bank and deposited it. All of it worked. I replied with a couple of videos saying I couldn't reproduce it.

He came back with logs that were hard to argue with. His client was sending its real position to the server in an RPC every 5 seconds and that always arrived, while the server still had him where he was before he had even spawned. His server host had also reproduced it on two fresh servers.

The one big difference was that his server ran on Linux, using Proton to run the Windows version. So I went down that road.

## Blaming Proton

I got two servers going in Docker, one with Wine and one with Proton, and both of them worked fine. I even ran out of disk space doing it.

Then while I was messing around on the Proton one I opened the survival kit the game gives you, and the server stopped seeing me move. I dropped my gun on the floor and couldn't pick it back up, even though it was right in front of me. As far as the server knew I was still stood where I had opened the kit, so the gun was too far away.

At this point I was pretty sure it was a Proton issue. I was wrong, because opening the kit on the Wine server did the same thing.

When I rejoined to try again I was frozen from the second I joined. The game saves your inventory, so I was joining with everything from the kit already on me. So it was something in the kit. I cleared out my save and started giving myself the items one at a time:

| Item | Server still sees me move |
|---|---|
| Bandage | Yes |
| 9mm ammo | Yes |
| Medkit | No |

Then I tried the medkit on a normal Windows server and it broke there too. It was never Linux, or Wine, or Proton. The first time I tested it I just never had a medkit.

![Linux, Wine and Proton looking sad in a line-up while a medkit says it's just passing by](../assets/img/blog/medkit-suspects.png)

## What the medkit did

Nothing was logged on either side when it broke, so I added logging for everything that changes an object's snapshot version, with a stack trace. That pointed straight at it.

Snapshots are how s&box sends transforms and `[Sync]` values, and they are unreliable. A refresh is different, it's a reliable message you send when an object has changed in a way snapshots don't cover, like adding a component. Because they are sent differently, a snapshot can get there before the refresh it depends on.

To deal with that, a [rework of the snapshots](https://github.com/Facepunch/sbox-public/commit/347523ac6f4f1949d19adf58928ac456a0e582fd) gave every networked object a version. A refresh bumps it, and any snapshot with a different version gets ignored:

```csharp
if ( snapshotter is null || snapshotter.SnapshotVersion != version )
	return;
```

That's fine as long as everyone who gets the refresh ends up on the new version.

When you picked something up in his game, it cloned the item under your player on your client only and then disabled it. The medkit is a `Prop` with physics, and when you disable one of those it destroys the components it made and refreshes each of them. Those refreshes go through the networked object it's parented to, which is your player.

So your client bumped your player to version 1 and told the server about a component on the medkit. The server has never heard of that medkit, so it did this:

```csharp
var gameObject = scene.Directory.FindByGuid( message.GameObjectId );

if ( !gameObject.IsValid() )
	return;
```

It returned before it took the new version. Now your client is on version 1 and the server is on version 0, so the server ignores every snapshot from you and you ignore every snapshot about your player from the server. Nothing ever puts it right, so it stays like that until you leave.

![A player on version 1 asks the server to refresh a medkit, and the server on version 0 has no idea what medkit](../assets/img/blog/medkit-versions.png)

RPCs don't have a version, which is why they carried on working like nothing had happened.

Before the rework this same refresh was still getting ignored, it just didn't matter.

## The fix

Every refresh already has a full snapshot of the networked object inside it, including its id and version. So now if it can't apply the refresh itself, it still takes the version and the snapshot from it:

```csharp
private static void UpdateFromUnappliedRefresh( Scene scene, Connection source, byte[] tableData, byte[] snapshotData )
{
	var root = scene.Directory.FindByGuid( DeltaSnapshotSystem.ReadObjectId( snapshotData ) );
	if ( root?._net is null ) return;

	if ( !root._net.HasControl( source ) && !source.IsHost )
		return;

	root._net.UpdateFromRefresh( source, tableData, snapshotData );
}
```

![The server still has no idea what the medkit is, but it goes to version 1 anyway](../assets/img/blog/medkit-fixed.png)

I also fixed the other half of it. Refreshing a component that was in the middle of being destroyed now tells everyone it's been destroyed, instead of sending a refresh for something that's about to not exist.

My first idea was for the server to tell the client that it failed, so the client could go back to the old version. It sounds nicer, however there's one version for the object and everyone in the game shares it. If one player could apply the refresh and another couldn't, going backwards fixes it for one of them and breaks it for the other. Going forwards works for everyone.

## If you clone things locally

This is fixed in the engine now, however it's still a good idea to be careful with objects that only exist on one client if they are parented to something networked. Brayan, who made the issue, found about 145 items in his game that could trigger it. He now disables the item before parenting it to the player, and sets it to `NetworkMode.Never` while it's in your bag.

## Conclusion

I spent most of this looking at the wrong thing because the server was the obvious difference between us. If you can't reproduce something then it's worth asking what they had on them as well as what they are running it on.

It's also a bit of a sequel to [the sync var bug](investigating-the-missing-sync-vars-in-s-and-box-s-deltasnapshot-system.html), which was also two sides disagreeing about what the other one had.

## Links

- [The PR](https://github.com/Facepunch/sbox-public/pull/12265)
- [The issue](https://github.com/Facepunch/sbox-public/issues/12229)
- [s&box](https://sbox.game/)
- [s&box on GitHub](https://github.com/Facepunch/sbox-public/)
