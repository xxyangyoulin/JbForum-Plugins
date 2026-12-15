globalThis.adapter = {
  async boards(ctx) {
    const page = await ctx.http({url: ctx.site.baseUrl});
    if (page.status !== 200) throw new Error("首页请求失败：" + page.status);
    const links = await ctx.extract(page.body, "a[href*='forumdisplay'], a[href*='forum-']", {
      title: {mode: "text"}, url: {mode: "url"}
    }, page.url);
    const seen = new Set();
    const boards = links.filter(a => a.title && a.url && !seen.has(a.url) && seen.add(a.url));
    if (!boards.length) throw new Error("未找到板块，请检查页面样本、登录状态和板块选择器");
    return {boards};
  },
  async threads(ctx, input) {
    const page = await ctx.http({url: input.url});
    if (page.status !== 200) throw new Error("列表请求失败：" + page.status);
    const links = await ctx.extract(page.body, "a.s.xst, .post_infolist_tit a[href*='thread'], .post_infolist_tit a[href*='viewthread']", {
      title: {mode: "text"}, url: {mode: "url"}
    }, page.url);
    const next = await ctx.extract(page.body, ".pg a.nxt", {url: {mode: "url"}}, page.url);
    const seen = new Set();
    const threads = links.filter(a => a.title && a.url && !seen.has(a.url) && seen.add(a.url))
      .map(a => ({id: a.url, title: a.title, url: a.url}));
    if (!threads.length) throw new Error("没有解析到帖子，请使用实际列表页样本修正规则");
    return {threads, nextPageUrl: next[0]?.url || null};
  },
  async thread(ctx, input) {
    const page = await ctx.http({url: input.url});
    if (page.status !== 200) throw new Error("详情请求失败：" + page.status);
    const titles = await ctx.extract(page.body, "#thread_subject, h1", {title: {mode: "text"}}, page.url);
    const rows = await ctx.extract(page.body, "#postlist > div[id^='post_']", {
      id: {mode: "attribute", attribute: "id"},
      author: {selector: ".authi a.xw1, .authi a[href*='uid']", mode: "text"},
      bodies: {selector: ".t_f", mode: "content", all: true}
    }, page.url);
    const posts = rows.filter(row => row.bodies.length).map(row => ({
      id: row.id, author: row.author, blocks: row.bodies[0]
    }));
    const next = await ctx.extract(page.body, ".pg a.nxt", {url: {mode: "url"}}, page.url);
    if (!titles.length || !posts.length) throw new Error("详情结构不匹配，请提供包含正文的页面样本");
    return {title: titles[0].title, url: page.url, posts, nextPageUrl: next[0]?.url || null};
  }
};
