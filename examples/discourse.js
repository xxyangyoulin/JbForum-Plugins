globalThis.adapter = {
  async boards(ctx) {
    const url = await ctx.resolve("categories.json", ctx.site.baseUrl);
    const page = await ctx.http({url});
    if (page.status !== 200) throw new Error("分类请求失败：" + page.status);
    const data = JSON.parse(page.body);
    if (!Array.isArray(data.category_list?.categories)) throw new Error("分类接口结构不匹配");
    const boards = [];
    for (const c of data.category_list.categories) {
      boards.push({title: c.name, description: c.description_text || "",
        url: await ctx.resolve("c/" + c.slug + "/" + c.id + ".json", ctx.site.baseUrl)});
    }
    return {boards};
  },
  async threads(ctx, input) {
    const page = await ctx.http({url: input.url});
    if (page.status !== 200) throw new Error("列表请求失败：" + page.status);
    const data = JSON.parse(page.body);
    if (!Array.isArray(data.topic_list?.topics)) throw new Error("主题列表接口结构不匹配");
    const threads = [];
    for (const t of data.topic_list.topics) {
      threads.push({id: String(t.id), title: t.title,
        url: await ctx.resolve("t/" + t.id + ".json", ctx.site.baseUrl),
        publishedAt: t.created_at || "", repliesText: String(Math.max(0, t.posts_count - 1))});
    }
    let nextPageUrl = null;
    if (data.topic_list.more_topics_url) {
      let path = data.topic_list.more_topics_url;
      const query = path.indexOf("?");
      const route = query < 0 ? path : path.slice(0, query);
      const suffix = query < 0 ? "" : path.slice(query);
      path = (route.endsWith(".json") ? route : route + ".json") + suffix;
      nextPageUrl = await ctx.resolve(path, page.url);
    }
    return {threads, nextPageUrl};
  },
  async thread(ctx, input) {
    const page = await ctx.http({url: input.url});
    if (page.status !== 200) throw new Error("主题请求失败：" + page.status);
    const data = JSON.parse(page.body);
    if (!data.title || !Array.isArray(data.post_stream?.posts)) throw new Error("正文接口结构不匹配");
    const posts = [];
    for (const p of data.post_stream.posts) {
      const content = await ctx.extract(p.cooked || "", "body", {blocks: {mode: "content"}}, page.url);
      posts.push({id: String(p.id), author: p.username, time: p.created_at,
        blocks: content[0].blocks});
    }
    const last = data.post_stream.posts[data.post_stream.posts.length - 1];
    const nextPageUrl = last && data.highest_post_number > last.post_number
      ? await ctx.resolve("t/" + data.id + "/" + (last.post_number + 1) + ".json", ctx.site.baseUrl) : null;
    return {title: data.title, url: page.url, posts, nextPageUrl};
  }
};
