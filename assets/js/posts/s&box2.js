window.BLOG_POSTS = window.BLOG_POSTS || {};
window.BLOG_POSTS["deltasnapshotbug"] = {
  title: "Investigating the missing sync vars in s&box's DeltaSnapshot System",
  date: "July 2026",
  author: "Josh Mobley",
  headerImage: "assets/img/blog/sbox_2.png",
  description: "Investigating an issue with s&box's DeltaSnapshot system where some sync vars are not being sent to clients.",
  content: `
## Introduction

For anyone interested in s&box's networking, I have another blog that goes into the details of how the DeltaSnapshot system works, and how it is designed to be efficient. 

## The Bug

So someone had pointed this [issue](https://github.com/Facepunch/sbox-public/issues/795) to me that it was possible for an object to get two sync vars out of sync. 

The code itself looked very simple, there is a counter that counts up and a fake boolean that flips between true and false dependant on that counter. The code is below:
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

My first port of call was to repo this, I have this cool tool called [Clumsy](https://jagt.github.io/clumsy/) which allows you to simulate network conditions, so I set it up to lag for more than 250ms and it happened almost instantly, which was strange. What does the 250ms have to do with anything? (This would be a hint to the issue later on)

<div class="video-wrapper">
    <iframe width="560" height="315" src="https://www.youtube.com/embed/i1XP1RmZJGQ?si=dPul_lRpI2gnFAmr" title="YouTube video player" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>
</div>

Once I was able to repo it I double checked that sync vars were being sent in the same packet, which they were. Now if you read my previous blog you would know the 250ms timer is the timer that the client has to acknowledge a snapshot, if it doesn't then the server will resend the snapshot. So I thought maybe the client was not acknowledging the snapshot in time, so I added some logging to see if that was the case, and it was! The client was not acknowledging the snapshot in time which means that older ack's were coming in late.

The code below is what checks what data to actual send via a delta snapshot cycle. You can see the timer right there!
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

TryGetHash treats an expired prediction as if it didnt get there at all, not that it just didnt get back in time. So the client COULD have recieved the data and been perfectly fine with it, but the server just assumed it didnt get there so it falls back to the last known value that the server knows we have which COULD be the same value we are trying to send. In the instance of true -> false -> true, its very likely that we are sending the same value as the last known value, so it will not send it again, which is why we are missing sync vars.

Examples:

• predicted=2, incoming=3 -> IsNewer(2,3) = false -> remove (OK)
• predicted=5, incoming=3 -> IsNewer(5,3) = true -> don't remove (keep prediction)

## The Fix

Changing the code to this means that an expiry is treated as if it was never sent, so the server will send the value again, which is what we want. So we always get the right value!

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
			value = predicted.Value;
			return true;
		}

		value = null;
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

Currently I am working on trying to introduce dorment objects! This significantly reduces the amount of data that needs to be sent to clients, and also reduces the amount of work the server has to do. 

<br>

## Links

s&box: [https://sbox.facepunch.com/](https://sbox.facepunch.com/)
Code: [https://github.com/Facepunch/sbox-public/](https://github.com/Facepunch/sbox-public/)
  `
};