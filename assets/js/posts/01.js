window.BLOG_POSTS = window.BLOG_POSTS || {};
window.BLOG_POSTS["01"] = {
  slug: "object-pooling-in-multiplayer-performance-and-pitfalls",
  title: "Object pooling in a multiplayer game",
  date: "October 2020",
  author: "Josh Mobley",
  headerImage: "assets/img/optimized/portfolio/portfolio-11.jpg",
  description: "The issues with using object pooling in a fully multiplayer game.",
  content: `
<div class="video-wrapper">
    <iframe src="https://www.youtube.com/embed/-Bgl3AXwzYg?showinfo=0" title="Object Pooling Script Demo" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>
</div>

The video above shows the object pooling script that I made for my university tower defence game. It allowed me to easily pool and unpool objects by an ID at a "reasonable" rate.

This is an example of the code that is needed to get one:
\`\`\`csharp
GameObject curBullet = objectPooler.curObjectPooler.getObject(ID);

if (curBullet == null)
	curBullet = Instantiate(PREFAB);
\`\`\`

## Data structure

This is all stored in the data structure below. This makes it so that I can see if it is already in the list, however it allows the string key to be the same on multiple objects so that there can be more than one "bullets" ID.
\`\`\`csharp
public List<KeyValuePair<string, GameObject>> objectPool;
\`\`\`

## Issues

While this solution worked there were a few problems, including the objects not resetting to default numbers, meaning that enemies would spawn dead and as the wrong class. Which resulted in some interesting side effects. For example:

<div class="video-wrapper">
    <iframe src="https://www.youtube.com/embed/kwmzc38T6Ek?showinfo=0" title="Object Pooling Bug Showcase" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>
</div>

## Pros

This system however enabled me to spawn mass amounts of enemies with little to no loss in fps. It was a lot better than creating a new enemy every time I needed it and was a great skill to learn. All bullets and enemies in the video below are using the object pooler.

<div class="video-wrapper">
    <iframe src="https://www.youtube.com/embed/POXiNS1v1dQ?showinfo=0" title="Object Pooling Performance Benefit Showcase" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>
</div>`
};
