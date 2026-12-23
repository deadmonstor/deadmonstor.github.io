---
title: Making 10,000 idle objects nearly free in s&box
date: 2026-12-23
description: How network dormancy lets them go to sleep.
image: assets/img/blog/dormancy-preview.png
---

## Introduction

In my [DeltaSnapshot post](optimizing-networked-state-sync-a-look-at-s-and-box-s-deltasnapshot-system.html) I said I was testing a change to make network objects go dormant, and that I was sure I had missed some edge cases. It's in the engine now, and yeah I had missed some edge cases.

## The problem

Every network tick s&box would go over every networked object, capture its state, hash it and compare that against what each player already has. If nothing had changed then it sent nothing, however it still had to do all of that work to find out there was nothing to send.

Most objects in a scene are just sat there doing nothing. With 10,000 idle objects that was over 6ms every tick to send nothing at all.

![A sweating server asking every crate if it changed, and every crate saying no](../assets/img/blog/dormancy-asking.png)

Unreal already has [network dormancy](https://dev.epicgames.com/documentation/en-us/unreal-engine/actor-network-dormancy-in-unreal-engine) for this, however there you have to manage it yourself by setting how an actor goes dormant and flushing it when you change something. I wanted it to just work without anyone having to touch their game code.

## Going to sleep

So instead of looping over everything, the scene now keeps a list of objects that might have something to send. An object stays in that list until everyone has acknowledged its latest state and nothing has changed for a second, then it gets dropped and costs basically nothing until something changes.

![One crate that moved is on the server's list, the rest are asleep and not its problem](../assets/img/blog/dormancy-asleep.png)

The one second wait is there because I was a bit worried about objects going in and out of the list all the time. If something changes a few times a second then it's cheaper to just leave it awake.

This is what runs after each send:

```csharp
private void RetireSettledNetworkObjects( double now )
{
	var kept = 0;
	for ( var i = 0; i < _dirtyNetworkObjects.Count; i++ )
	{
		var obj = _dirtyNetworkObjects[i];
		if ( obj.IsValid && !obj.IsDeltaDormant && (!obj.IsFullyUpdated || !obj.CanSleepAt( now )) )
		{
			_dirtyNetworkObjects[kept++] = obj;
			continue;
		}

		obj.IsDirty = false;
	}

	_dirtyNetworkObjects.RemoveRange( kept, _dirtyNetworkObjects.Count - kept );
}
```

The list was a HashSet to start with, however an object already knows if it's in there with `IsDirty`, so a List does the same job and is a lot cheaper to loop over.

## Waking up

This is the hard part. If you miss one place where something can change then that object is stuck asleep and nobody ever gets the update, which is a lot worse than being slow.

So anything that changes networked state calls `MarkDirty`, which is sync vars, transforms, being enabled or disabled, changing parent, changing owner, `NetList` and `NetDictionary`. Someone new joining also wakes everything up, because they don't have any of it yet.

```csharp
public void MarkDirty()
{
	// Network containers can outlive the object that owns them.
	if ( !IsValid ) return;
	if ( IsProxy && !Networking.IsHost ) return;

	// Animation sets bone and attachment transforms from worker threads.
	if ( !ThreadSafe.IsMainThread )
	{
		GameObject.Scene.QueueWorkerThreadNetworkWake( this );
		return;
	}

	DirtyRevision = unchecked(DirtyRevision + 1);
	IsFullyUpdated = false;
	ExtendDormancyGrace();
	IsDeltaDormant = false;
	GameObject.Scene.MarkNetworkObjectDirty( this );
}
```

`DirtyRevision` is there for a similar reason to the late acks in [my last post](investigating-the-missing-sync-vars-in-s-and-box-s-deltasnapshot-system.html). An object can change after its state has been captured but before the send has finished, and then you would be putting it to sleep based on the old state. So it remembers the revision from before the capture, and the object only counts as up to date if it's still the same one afterwards.

![A crate turns blue after it was copied, then goes to sleep while everyone still has the orange one](../assets/img/blog/dormancy-revision.png)

## Things I got wrong

Animation runs on worker threads, so moving a networked bone was changing the list from the wrong thread. That's why `MarkDirty` has that thread check in it, the wake goes in a queue and the main thread picks it up.

There was also a good one with turning position sync off and on. If the host turned it back on for an object a client owned, the client's object was asleep and had no idea it needed to send anything. So the owner saw it in one place and everyone else saw it somewhere else, until the owner next moved it. Now changing any of the network flags wakes it up.

![The owner sees the crate on the right, everyone else sees it on the left, and the crate is asleep](../assets/img/blog/dormancy-desync.png)

Even after all that [Lorenz fixed two more](https://github.com/Facepunch/sbox-public/commit/e6e1051a62e5d193b7f5f742cc259009caf8bc9a) the day after I finished it. Snapshots get sent at the end of the frame, so an animation could wake something up after the queue had already been emptied, and changing `AlwaysTransmit` didn't always wake the object.

## Lists and dictionaries

If you have a normal `List` or `Dictionary` with `[Sync]` on it then the object never goes to sleep. The engine has no way to know you called `Add` on it, so the only way to find out is to check it every tick.

![A server has to keep asking a List if it changed, a NetList just tells it](../assets/img/blog/dormancy-lists.png)

I did try to get around this by reading the version number that `List` keeps internally, however that relies on .NET never changing how it works and if it did then nobody would notice. I didn't like it at all so I binned it.

So if you want your objects to sleep then use `NetList` and `NetDictionary`, they tell the engine when they change. `SyncFlags.Query` has the same problem, and that's obsolete now anyway.

## The results

This is with 64 fake players connected, in milliseconds per tick:

| Test | Before | After |
|---|---:|---:|
| 10,000 idle objects | 6.35 | 0.02 |
| 10,000 idle objects with `NetList` and `NetDictionary` | 7.95 | 0.02 |
| 1,000 objects, 1% changing | 0.93 | 0.21 |
| 1,000 objects, all changing | 17.79 | 17.54 |

The last one is the important one for me, if everything is changing then dormancy can't help you, but it doesn't make it any worse either.

These are lower than what's in the [PR](https://github.com/Facepunch/sbox-public/pull/12147) because that was the first version. For something closer to a real game, the bowling alley map has 563 networked objects and with 32 fake players it went from 0.47ms to 0.09ms.

## Seeing it yourself

If you have cheats on you can use `net_debug_dormancy 1` and it will put a label on every network object. Green is asleep, yellow is awake, orange is asleep because nobody can see it, and grey is something another player is in charge of.

![Props going to sleep and waking up in s&box](https://youtu.be/FvGqHU79bKQ)

If something in your game is always yellow and it isn't doing anything, it's probably a `List` or `Dictionary` that should be a `NetList` or `NetDictionary`.

## Conclusion

Finding everything that could wake an object up took a lot longer than putting them to sleep did. Dormancy also got a shoutout in the [s&box update](https://sbox.game/news/familar-territory/) which was pretty cool 😄

## Links

- [The PR](https://github.com/Facepunch/sbox-public/pull/12147)
- [s&box](https://sbox.game/)
- [s&box on GitHub](https://github.com/Facepunch/sbox-public/)
