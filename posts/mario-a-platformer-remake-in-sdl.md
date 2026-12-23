---
title: Mario recreation in SDL2
date: 2020-10-27
description: Things I learnt recreating Mario in C++ and SDL2.
image: assets/img/optimized/portfolio/portfolio-1.jpg
unlisted: true
---

This was the 2nd prototype game that I had created within C++ and the first time that I had used SDL2. The framework is very well documented and the documentation was easy to understand.

I am going to be talking about some of the things that I learnt within this project. The code is [here](https://github.com/deadmonstor/Games-Engine-Creation).

![Mario Remake in SDL Demo](https://youtu.be/6ndRuoH8Zi4)

## Static variables to get "global" versions of objects

This made it very easy to reference managers, even in different languages. For example in the tower defence game that I am making I am able to call out to a static variable to change things within that instance of the class, which is only going to be created once.

This is the code that was used within Mario.

```cpp
class* class::mInstance = nullptr;

class* class::Instance()
{
	if (!mInstance)
		mInstance = new class();

	return mInstance;
}
```

Header:
```cpp
class class
{
private:
	static class* mInstance;
};
```

This allowed me to write code like this. Obviously you will probably want to store this within a variable and not just directly call the Instance function every time you want to do anything.

```cpp
class::Instance()->function();
```

## Having a pipeline of events

This makes it so that things have the right data at the right time. What I mean is that sometimes I was having issues with the camera feeling laggy. This was because the data that was controlling the camera was running after the camera had updated, meaning that the camera was always on last frame's data.

```cpp
#define RENDERUPDATE 1
#define PRETICK 2
#define POSTTICK 3
#define PREMAPCHANGE 4
#define POSTMAPCHANGE 5
```

The order that the default game loop would go through is PRETICK, RENDERUPDATE then POSTTICK. Within the PRETICK and RENDERUPDATE events there were the ones that SDL2 injected, which made it so that you could control the camera with your mouse and keyboard. Having this system in place made me understand the reason why UE4 and Unity do this in the first place.

Hopefully this will help someone else one day as I know it has helped me! I have had a blast learning this.
