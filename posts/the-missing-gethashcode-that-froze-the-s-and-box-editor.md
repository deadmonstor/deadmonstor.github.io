---
title: The missing GetHashCode that froze the s&box editor
date: 2027-01-12
description: 20,000 references, one hash.
image: assets/img/blog/hash-preview.png
---

## Introduction

I was trying to see how the s&box editor copes with 50,000 gizmos, so I made a component that spawns 50,000 objects when you add it to the scene. I added it and the editor froze.

To be fair I had just asked it to make 50,000 objects, so I expected it to take a few seconds. It didn't come back though, and it burned through about 15 minutes of CPU time doing it.

## What it was stuck on

It could have been stuck spawning the objects or drawing them, so I took three stack samples of the main thread, 6 seconds apart. All three were in the same place and it was neither of those:

```
SceneUndoSnapshot.DisposeInternal
  ValueType.Equals
```

It was the undo system. The objects had already been made, and the editor was just trying to remember what it had created so that you could undo it. It does that by putting a reference to every new object in a `HashSet`:

```csharp
HashSet<GameObjectReference> createdGameObjectRefs = new();
foreach ( var go in _createdGameObjects )
{
	// ...
	createdGameObjectRefs.Add( GameObjectReference.FromInstance( go ) );
}
```

Adding 50,000 things to a `HashSet` should take a few milliseconds. The clue is `ValueType.Equals`, because a `HashSet` should barely need to compare anything, and that's the slow version you get when a struct doesn't have its own.

## Every reference had the same hash

This is `GameObjectReference` with everything but the fields taken out:

```csharp
internal readonly struct GameObjectReference
{
	public string ReferenceType { get; }
	public Guid GameObjectId { get; }
	public string? PrefabPath { get; }
}
```

There's no `GetHashCode`, so it uses the one .NET gives every struct. If your struct is just plain bytes then .NET can hash all of it. However if there's a reference in there, like a string, then it hashes the first field that isn't null and ignores the rest.

The first field here is `ReferenceType`, which is what tells the JSON what kind of reference it is. For a `GameObjectReference` it's always `"gameobject"`, so every single one has the same hash. I made 20,000 of them with different ids to check and got one hash back.

A `HashSet` uses the hash to work out which bucket something goes in, so all of them ended up in the same bucket.

![Three empty buckets and one with every crate piled up in it](../assets/img/blog/hash-same-bucket.png)

Every time you add one it has to be compared against everything already in there, which for 50,000 objects is about 1.25 billion compares, and each of those goes through reflection.

![A new crate asking every other crate if it's the same one, and every crate saying no](../assets/img/blog/hash-are-you-me.png)

The annoying part is that nothing was actually broken. The set still had the right things in it, it just took forever, so no test was ever going to fail. If the id had been the first field in the struct then the hashes would have all been different and I don't think anyone would have noticed.

`ComponentReference` had exactly the same problem with `"component"`.

## Then it froze again

After I changed my test code the editor hotloaded and froze again. The undo history holds on to those sets, and a hotload rebuilds them, so it had to do all of that work a second time. It would have done it on every hotload after that as well.

You don't need a silly stress test to hit this either. Pasting or duplicating a big hierarchy does the same thing, and it gets a lot worse the more objects you have. Double the objects is four times the compares.

## The fix

Both structs now have their own `Equals` and `GetHashCode`:

```csharp
public bool Equals( GameObjectReference other )
{
	return GameObjectId == other.GameObjectId
		&& string.Equals( PrefabPath, other.PrefabPath, StringComparison.Ordinal )
		&& string.Equals( ReferenceType, other.ReferenceType, StringComparison.Ordinal );
}

public override int GetHashCode() => HashCode.Combine( GameObjectId, PrefabPath );
```

`ReferenceType` is left out of the hash on purpose, it's the same for all of them so it doesn't help.

![Four happy crates, each in its own bucket](../assets/img/blog/hash-own-bucket.png)

This is how long it takes to add them all to a `HashSet`, timed on a copy of the struct:

| Objects | Before | After |
|---:|---:|---:|
| 1,000 | 332 ms | 0.39 ms |
| 10,000 | 8.43 s | 1.64 ms |
| 50,000 | 112.5 s | 2.47 ms |

`ComponentReference` was about the same, 50,000 of those went from 142.9 seconds to 6.27ms.

## There were more

That got rid of the big freeze, however undoing those 50,000 objects was still slow. Destroying them had two more problems of the same kind, one of which I had already found the day before:

- Each child looked for itself in its parent's list from the front, but they get destroyed from the back. Searching from the end instead took destroying 50,000 children [from 4 seconds to 45ms](https://github.com/Facepunch/sbox-public/pull/12323).
- The hierarchy panel went over the whole list of children once for every object that had gone. Doing it in one pass took 20,000 children [from 1.4 seconds to 9ms](https://github.com/Facepunch/sbox-public/pull/12281).

None of these show up with 100 objects, which is why you have to go and try something silly every now and then.

## Checking your own code

I didn't want to find the next one by freezing the editor again, so I made a small Roslyn tool that goes through all of the code looking for structs like this being used as a key. On the whole of s&box it found two that always had the same hash, and they were the two I had just hit.

If you use a struct in a `HashSet`, as a `Dictionary` key or in something like `Distinct` then give it a proper `GetHashCode`. The easy way is to let the compiler do it:

```csharp
public readonly record struct Reference( string Type, Guid Id );
```

A `record struct` hashes every field, so I got 20,000 different hashes out of 20,000 with that. For these two I just wrote the methods out by hand, so what gets saved into scenes and prefabs stayed exactly the same.

## Links

- [The PR](https://github.com/Facepunch/sbox-public/pull/12286)
- [s&box](https://sbox.game/)
- [s&box on GitHub](https://github.com/Facepunch/sbox-public/)
