window.BLOG_POSTS = window.BLOG_POSTS || {};
window.BLOG_POSTS["objectsnapshots"] = {
  slug: "object-leaking-via-initial-snapshots-in-s-and-box",
  title: "Object leaking via Initial Snapshots in s&box",
  date: "July 2026",
  author: "Josh Mobley",
  headerImage: "assets/img/blog/sbox_3.jpg",
  description: "Investigating how objects can leak to clients via Initial Snapshots in s&box.",
  content: `
## Introduction

In s&box you can hide a networked object from certain players. You implement INetworkVisible on a component, turn off AlwaysTransmit, and the engine calls IsVisibleToConnection for each connection before it sends any Sync or Transform updates. If it returns false that client doesn't get updates for the object, which is what you want for things like fog of war or hidden enemies.

The problem was this only applied to the updates. It never applied to the initial snapshot, which is the state a client gets sent when it joins the game.

## The Bug

So someone had made an [issue](https://github.com/Facepunch/sbox-public/issues/10938) about the initial snapshot ignoring the visibility rules.

The code itself looked very simple, it just loops over every networked object and adds it to the snapshot without checking if the client should be able to see it:
\`\`\`csharp
internal void SerializeNetworkObjects( List<object> collection )
{
	foreach ( var target in networkedObjects )
	{
		collection.Add( target.GetCreateMessage() );
	}
}
\`\`\`

So when you joined you would get the current state of every networked object, including the ones you should never have been able to see. After that the visibility check kicks in and you stop getting updates for them, however you still have the object and where it was when you joined.

In a PvP game that means someone could join and get the position of every player on the server, which is a pretty good start for a wallhack.

## The Fix

The PR for this fix is [here](https://github.com/Facepunch/sbox-public/pull/11383)

Now it knows who the snapshot is for, so it can leave out anything that client can't see. This is what got merged:
\`\`\`csharp
internal void SerializeNetworkObjects( Connection source, List<object> collection )
{
	foreach ( var target in networkedObjects )
	{
		if ( target.GameObject?.IsDestroyed ?? true )
			continue;

		// Filter on the root's real visibility, not ShouldTransmit which is stale for a fresh join.
		var root = target.RootNetworkObject;
		if ( source is null || target.ShouldIncludeInSnapshot( source )
			|| (root != target && (root?.ShouldIncludeInSnapshot( source ) ?? false)) )
		{
			collection.Add( target.GetCreateMessage() );
		}
	}
}
\`\`\`

This does mean that the client might not have the object at all when it becomes visible later on. So the server now keeps track of who has been sent each object, and if you haven't got it yet it sends you the create message first:
\`\`\`csharp
internal void EnsureCreateMessageSent( Connection target )
{
	if ( !_createMessageConnections.Add( target.Id ) )
		return;

	target.SendMessage( GetCreateMessage() );
}
\`\`\`

EDIT: The [dormant objects](https://github.com/Facepunch/sbox-public/pull/12147) I was working on when I wrote this are in the engine now as well.

<br>

## Links

s&box: [https://sbox.game/](https://sbox.game/)
Code: [https://github.com/Facepunch/sbox-public/](https://github.com/Facepunch/sbox-public/)
Issue: [https://github.com/Facepunch/sbox-public/issues/10938](https://github.com/Facepunch/sbox-public/issues/10938)
  `
};
