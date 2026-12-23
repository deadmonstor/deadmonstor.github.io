window.BLOG_POSTS = window.BLOG_POSTS || {};
window.BLOG_POSTS["deltasnapshotbug"] = {
  slug: "investigating-the-missing-sync-vars-in-s-and-box-s-deltasnapshot-system",
  title: "Investigating the missing sync vars in s&box's DeltaSnapshot System",
  date: "July 2026",
  author: "Josh Mobley",
  headerImage: "assets/img/blog/sbox_2.png",
  description: "Investigating an issue with s&box's DeltaSnapshot system where some sync vars are not being sent to clients.",
  content: `
## Introduction

For anyone interested in s&box's networking, I have [another blog](optimizing-networked-state-sync-a-look-at-s-and-box-s-deltasnapshot-system.html) that goes into the details of how the DeltaSnapshot system works, and how it is designed to be efficient. 

## The Bug

So someone had pointed this [issue](https://github.com/Facepunch/sbox-public/issues/795) to me that it was possible for an object to get two sync vars out of sync. 

The code itself looked very simple: there is a counter that counts up and a fake boolean that flips between true and false depending on that counter. The code is below:
\`\`\`csharp
public sealed class SyncTestComp : Component
{
	[Property][Sync] public int Counter { get; set; }
	[Property][Sync] public int Flipper { get; set; }

	protected override void OnFixedUpdate()
	{
		if ( !IsProxy )
		{
			Counter++;

			if ( Counter % 2 == 0 )
			{
				Flipper = 0;
			}
			else
			{
				Flipper = 1;
			}
		}
	}

	protected override void OnUpdate()
	{
		if ( Counter % 2 == 0 && Flipper != 0 )
		{
			Log.Info( "Counter is even, but Flipper != 0" );
		}
		else if ( Counter % 2 != 0 && Flipper != 1 )
		{
			Log.Info( "Counter is odd, but Flipper is != 1" );
		}
	}
}
\`\`\`

Somehow though the code in OnUpdate was logging, which was strange because you would assume if one was changed then the other would be changed as well, but that was not the case.

## The Investigation

My first port of call was to repro this, I have this cool tool called [Clumsy](https://jagt.github.io/clumsy/) which allows you to simulate network conditions, so I set it up to lag for more than 250ms and it happened almost instantly, which was strange. What does the 250ms have to do with anything? (This would be a hint to the issue later on)

<div class="video-wrapper">
    <iframe width="560" height="315" src="https://www.youtube.com/embed/i1XP1RmZJGQ?si=dPul_lRpI2gnFAmr" title="YouTube video player" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>
</div>

Once I was able to repro it I double checked that sync vars were being sent in the same packet, which they were. Now if you read my previous blog you would know the 250ms timer is the timer that the client has to acknowledge a snapshot, if it doesn't then the server will resend the snapshot. So I thought maybe the client was not acknowledging the snapshot in time, so I added some logging to see if that was the case, and it was! The client was not acknowledging the snapshot in time which means that older ack's were coming in late.

The code below is what checks what data to actually send via a delta snapshot cycle. You can see the timer right there!
\`\`\`csharp
/// <summary>
/// Try to get the hash of the value from the specified slot.
/// </summary>
public bool TryGetHash( int slot, out ulong hash, float timeNow )
{
	if ( _predictedData.TryGetValue( slot, out var predicted ) && timeNow <= predicted.ExpireTime )
	{
		hash = predicted.Hash;
		return true;
	}

	if ( Data.TryGetValue( slot, out var e ) )
	{
		hash = e.Hash;
		return true;
	}

	hash = 0;
	return false;
}
\`\`\`

TryGetHash treats an expired prediction as if it didn't get there at all, not that it just didn't get back in time. So the client COULD have received the data and been perfectly fine with it, but the server just assumes it didn't get there and falls back to the last known value, which COULD be the same value we are trying to send. So with true -> false -> true it's very likely that the value never gets sent again, which is why sync vars go missing.

The other half of it was the acks. When one came in the server would just remove the prediction for that slot, without checking if it was actually the snapshot being acked. So a late ack could remove a newer prediction. Now it checks the snapshot ID first:

• predicted=2, incoming=3 -> IsNewer(2,3) = false -> remove (OK)
• predicted=5, incoming=3 -> IsNewer(5,3) = true -> don't remove (keep prediction)

## The Fix

As well as that check, TryGetHash now treats an expired prediction as a miss instead of falling back to the old value. So the server will send the value again, which is what we want!

\`\`\`csharp
/// <summary>
/// Try to get the hash of the value from the specified slot.
/// </summary>
public bool TryGetHash( int slot, out ulong hash, float timeNow )
{
	if ( _predictedData.TryGetValue( slot, out var predicted ) )
	{
		if ( timeNow <= predicted.ExpireTime )
		{
			hash = predicted.Hash;
			return true;
		}

		hash = 0;
		return false;
	}

	if ( Data.TryGetValue( slot, out var e ) )
	{
		hash = e.Hash;
		return true;
	}

	hash = 0;
	return false;
}
\`\`\`


After the changes video:
<div class="video-wrapper">
<iframe width="560" height="315" src="https://www.youtube.com/embed/MXKmexLvS80?si=BCmiQ2B8h2PemxlL" title="YouTube video player" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>
</div>

The PR for this fix is [here](https://github.com/Facepunch/sbox-public/pull/11359)

EDIT: This is in the engine now, and so are the [dormant objects](https://github.com/Facepunch/sbox-public/pull/12147) I was working on when I wrote this.

<br>

## Links

s&box: [https://sbox.game/](https://sbox.game/)
Code: [https://github.com/Facepunch/sbox-public/](https://github.com/Facepunch/sbox-public/)
  `
};
