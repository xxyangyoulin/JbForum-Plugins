globalThis.adapter = {
  async boards(ctx) {
    const page = await ctx.http({url: ctx.site.baseUrl});
    if (page.status !== 200) throw new Error("首页请求失败：" + page.status);
    const links = await ctx.select(page.body, "a[href*='forumdisplay'], a[href*='forum-']", page.url);
    const seen = new Set();
    const boards = links.filter(a => a.text && a.href && !seen.has(a.href) && seen.add(a.href))
      .map(a => ({title: a.text, description: "", url: a.href}));
    if (!boards.length) throw new Error("未找到板块，请检查页面样本、登录状态和板块选择器");
    return {boards};
  },
  async threads(ctx, input) {
    const page = await ctx.http({url: input.url});
    if (page.status !== 200) throw new Error("列表请求失败：" + page.status);
    const links = await ctx.select(page.body, "a.s.xst, .post_infolist_tit a[href*='thread'], .post_infolist_tit a[href*='viewthread']", page.url);
    const next = await ctx.select(page.body, ".pg a.nxt", page.url);
    const seen = new Set();
    const threads = links.filter(a => a.text && a.href && !seen.has(a.href) && seen.add(a.href))
      .map(a => ({id: a.href, title: a.text, url: a.href}));
    if (!threads.length) throw new Error("没有解析到帖子，请使用实际列表页样本修正规则");
    return {threads, nextPageUrl: next[0]?.href || null};
  },
  async thread(ctx, input) {
    const page = await ctx.http({url: input.url});
    if (page.status !== 200) throw new Error("详情请求失败：" + page.status);
    const titles = await ctx.select(page.body, "#thread_subject, h1", page.url);
    const rows = await ctx.select(page.body, "#postlist > div[id^='post_']", page.url);
    const posts = [];
    for (const row of rows) {
      const content = await ctx.select(row.html, ".t_f", page.url);
      if (!content.length) continue;
      const author = await ctx.select(row.html, ".authi a.xw1, .authi a[href*='uid']", page.url);
      posts.push({id: row.attrs.id, author: author[0]?.text || "", content: content[0].text, imageUrls: []});
    }
    const next = await ctx.select(page.body, ".pg a.nxt", page.url);
    if (!titles.length || !posts.length) throw new Error("详情结构不匹配，请提供包含正文的页面样本");
    return {title: titles[0].text, url: page.url, posts, nextPageUrl: next[0]?.href || null};
  }
};
