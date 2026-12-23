window.BLOG_POSTS = window.BLOG_POSTS || {};
window.BLOG_POSTS["towerdefence"] = {
  slug: "online-co-op-tower-defence-multiplayer-and-optimization",
  title: "Online co-op tower defence in Unity",
  date: "November 2020",
  author: "Josh Mobley",
  headerImage: "assets/img/optimized/portfolio/portfolio-0.jpg",
  description: "My second year university project, and what I learnt about networking with Mirror.",
  content: `
This is my first university project within second year. It had to be a tower defence game, and I chose to make an online co-op one where you could help each other to defend against the military that is trying to attack you.

The theme is military and I picked a simplistic style, as that is what most tower defence games go for and it looked good.

### Latest video
<div class="video-wrapper">
    <iframe src="https://www.youtube-nocookie.com/embed/YPYEVccUKag?controls=1" title="Tower Defence Development Update Video" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>
</div>

### Multiplayer show off
<div class="video-wrapper">
    <iframe src="https://www.youtube.com/embed/R_sFwsqeBqQ" title="Tower Defence Multiplayer Gameplay Showcase" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>
</div>

## Networking

For networking I was using [Mirror](https://github.com/MirrorNetworking/Mirror), which is a networking API that goes over the top of Unity's UNet system to make it easier for developers to implement it.

This is the code for syncing a variable between all clients.
\`\`\`csharp
[SyncVar]
int test = 0;
\`\`\`

This code allows you to fire a callback whenever it updates on any client.
\`\`\`csharp
[SyncVar(hook = nameof(setTest))]
int test = 0;

void setTest(int oldTest, int newTest)
{
	// Do stuff here.
}
\`\`\`

This made it very easy for me to network variables, however you have to make sure that you account for that value not being synced if you join the game after it is called.

### Commands

Networking from the client to the server needed a Command, think of this like a message telling the server what to do. Some of these messages needed authority to work on certain objects so that people cannot control the wrong person.

\`\`\`csharp
[Command]
public void CmdSetDoorState(DoorState newDoorState, NetworkConnectionToClient sender = null)
{
	if (sender.identity.GetComponent<Player>().hasDoorKey)
		doorState = newDoorState;
}
\`\`\`

This code will only allow the owner of the door to open the door. Something like this has to have a specific hierarchy, or a function called on it so that you can "give" it authority. Another way is to tell the command to ignore who the owner is.

\`\`\`csharp
[Command(ignoreAuthority = true)]
\`\`\`

I had to do the hierarchy like this so that every object under the player gets the authority to control itself.

<img src="https://i.imgur.com/vHbfAka.png" alt="Unity Hierarchy showing player object structure for Mirror Networking authority">

## Object pooling

I also wrote about [the object pooling I used in this project](object-pooling-in-multiplayer-performance-and-pitfalls.html) and the problems it caused in multiplayer.`
};
