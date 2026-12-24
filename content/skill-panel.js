// Screen-readable shortlist. Never dispatches a click on an X control.
(() => {
  function candidates(tweets, settings, own) {
    const seen = new Set()
    const result = []
    for (const tweet of tweets) {
      const name = tweet.querySelector('[data-testid="User-Name"]')
      if (!name || XOrbitDetectors.verifiedType(name) !== 'blue') continue
      const link = name.querySelector('a[href*="/status/"]')
      const match = link?.getAttribute('href')?.match(/^\/([a-zA-Z0-9_]{1,15})\/status\/(\d+)$/)
      if (!match || !name.querySelector('a[href="/' + match[1] + '"]')) continue
      const [, handle, id] = match
      if (seen.has(id) || own?.toLowerCase() === handle.toLowerCase()) continue
      const body = tweet.querySelector('[data-testid="tweetText"]')?.innerText || ''
      const hit = XOrbitKeywords.classify(body, settings.keywords || [], settings.excludedKeywords || [])
      if (!hit.matched) continue
      seen.add(id)
      result.push({handle, id, body: body.slice(0, 110), terms: hit.terms.slice(0,3),
        liked: !!tweet.querySelector('[data-testid="unlike"]'),
        url: 'https://x.com/' + handle + '/status/' + id})
    }
    return result
  }

  window.XOrbitSkill = {
    candidates,
    mount(root) {
      const view = root.querySelector('[data-view="skill"]')
      const list = view.querySelector('[data-list]')
      const summary = view.querySelector('[data-summary]')
      let generation = 0
      async function refresh() {
        const request = ++generation
        list.replaceChildren()
        summary.textContent = '正在检查本页…'
        try {
          const settings = await XOrbitStorage.getSettings()
          if (request !== generation) return
          const rows = candidates(document.querySelectorAll('[data-testid="tweet"]'), settings, XOrbitDetectors.currentHandle())
          summary.textContent = rows.length ? '本页候选 · ' + rows.length + ' 条' : '暂未匹配。浏览更多帖子后再点「重新筛选」。'
          for (const [i, row] of rows.entries()) {
            const card = document.createElement('article')
            card.className = 'item'
            function add(tag, style, text) {
              const el = document.createElement(tag)
              el.className = style
              el.textContent = text
              card.append(el)
              return el
            }
            add('div','item-title', (i+1) + ' · @' + row.handle)
            add('span','tag blue','蓝 V 待核实')
            if (row.liked) add('span','tag','已赞')
            add('div','item-meta','命中词 · ' + row.terms.join(' / '))
            add('p','item-title',row.body)
            const a = add('a','btn','核对原帖 ↗')
            a.href = row.url
            a.target = '_blank'
            a.rel = 'noopener noreferrer'
            a.setAttribute('aria-label','核对原帖 @' + row.handle + ' / ' + row.id)
            list.append(card)
          }
        } catch {
          summary.textContent = '读取失败，请刷新 X 页面后重试。'
        }
      }
      root.querySelector('[data-tab="skill"]').addEventListener('click', refresh)
      view.querySelector('[data-rescan]').addEventListener('click', refresh)
    }
  }
})()
