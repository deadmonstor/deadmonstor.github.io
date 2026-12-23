window.BLOG_POSTS = window.BLOG_POSTS || {};
window.BLOG_POSTS["mmo"] = {
  slug: "designing-a-scalable-mmo-my-final-year-project",
  title: "My final year project, an MMO backend",
  date: "May 2025",
  author: "Josh Mobley",
  headerImage: "assets/img/optimized/portfolio/portfolio-9.jpg",
  description: "A C# backend that splits an MMO into worlds and services, with a Unity client.",
  content: `
For my final year project I made a backend for an MMO, with a small prototype game on top to show it working. The backend is C# and the client is Unity.

The client connects to the main server, which then reroutes the messages to the correct world. It handles logging in and accounts, and player data is saved to a relational database.

## Worlds

Worlds were like "servers" in the sense that they could be created and destroyed at will. I made 3 of them:

*   MainWorldTemplate, the login screen
*   TownTemplate, the main game world
*   DungeonTemplate, for dungeons

## Services

Each world had its own set of services that could be turned on and off at will:

*   Login service
*   Game service
*   Chat service

Each service was its own process, meaning that they could be run on different machines or even in different data centres.

The login world only needed the login service, while the town and dungeon worlds used the game and chat services.


Here is an example of the MainWorldTemplate class:
\`\`\`csharp
public class MainWorldTemplate : WorldData
{
	public override bool IsJoinable => false;
	protected override bool IsUserIdsValid => false;

	public override void Start()
	{
		SceneId = SceneID.LoginScreen;
		WorldType = WorldType.Main;
		Services.Add(ServiceManager.LoadAndCreateService(new ServiceInfo(LoginService.Definition.Create(), WorldId, WorldType)));
		
		base.Start();
	}

	public override WorldData CreateNew()
	{
		return new MainWorldTemplate();
	}
}
\`\`\`

## Talking between services

Messages are all defined with Protobufs, both between the client and server and between the services themselves. So the login service could ask the game service or the chat service about the state of a user.

Here is an example of the Chat Service talking to the Game Service:
\`\`\`csharp
private static void AdminFlight(ServiceSocketClient socket, string[] args, int userId)
{
	var packet = InternalMessageTemplate.CreateInstance(
		MessageID.AdminFlight,
		new Recipients(RecipientType.SpecificServiceInWorld, null, ServiceType.Game), new PacketBase());
	
	socket.Send(packet);
}
\`\`\`

This is the chat command that lets an admin fly. The chat service doesn't know what to do with that command so it sends it over to the game service, which can handle permissions and so on.

## Conclusion
I am sure there would be bottlenecks if you put a lot of players on it, however it was great to get this working.

<div class="video-wrapper">
    <iframe src="https://www.youtube-nocookie.com/embed/i4QLsQG_lhE" title="MMO Framework Final Year Project Demo" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>
</div>`
};

