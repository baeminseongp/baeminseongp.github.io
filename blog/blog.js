const status = document.querySelector('#blog-status');
const list = document.querySelector('#post-list');
const blogRoot = new URL('./', import.meta.url);

function element(tag, text, className) {
  const node = document.createElement(tag);
  node.textContent = text;
  if (className) node.className = className;
  return node;
}

async function fetchBlogFile(path) {
  const response = await fetch(new URL(path, blogRoot));
  if (!response.ok) throw new Error(`Could not load ${path}: ${response.status}`);
  return response;
}

function postHeader(post, linkTitle) {
  const fragment = document.createDocumentFragment();
  const title = element(linkTitle ? 'h2' : 'h1', post.title);
  if (linkTitle) {
    const link = element('a', post.title);
    link.href = `post/?id=${encodeURIComponent(post.slug)}`;
    title.replaceChildren(link);
  }

  const metadata = element('p', '', 'post-meta');
  const date = element('time', post.date, 'meta');
  date.dateTime = post.date;
  metadata.append(date, element('span', post.category, 'tag'));

  const tags = element('ul', '', 'post-tags');
  tags.setAttribute('aria-label', 'Tags');
  for (const tag of post.tags) tags.append(element('li', tag));

  fragment.append(title, metadata, element('p', post.summary), tags);
  return fragment;
}

function showList(posts) {
  const search = document.querySelector('#search');
  const category = document.querySelector('#category');
  const entries = posts
    .sort((first, second) => second.date.localeCompare(first.date))
    .map(post => {
      const card = element('article', '', 'post-card');
      card.append(postHeader(post, true));
      return {
        card,
        category: post.category,
        text: [post.title, post.summary, post.category, ...post.tags]
          .join(' ').normalize('NFKC').toLowerCase()
      };
    });
  list.replaceChildren(...entries.map(entry => entry.card));

  function filterPosts() {
    const words = search.value.normalize('NFKC').trim().toLowerCase().split(/\s+/);
    let matches = 0;
    for (const entry of entries) {
      const visible = (!category.value || category.value === entry.category)
        && words.every(word => entry.text.includes(word));
      entry.card.hidden = !visible;
      if (visible) matches += 1;
    }
    status.textContent = matches
      ? `${matches} ${matches === 1 ? 'post' : 'posts'}`
      : 'No posts match your search.';
  }

  search.addEventListener('input', filterPosts);
  category.addEventListener('change', filterPosts);
  document.querySelector('#blog-controls').hidden = false;
  filterPosts();
}

async function showPost(posts) {
  const slug = new URLSearchParams(location.search).get('id');
  const post = posts.find(entry => entry.slug === slug);
  if (!post || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(post.slug)) {
    status.textContent = 'Post not found.';
    return;
  }

  const response = await fetchBlogFile(`posts/${post.slug}.md`);
  const markdown = await response.text();
  const content = document.querySelector('#post-content');

  document.title = `${post.title} | Research Blog | Minseong Bae`;
  document.querySelector('#post-header').append(postHeader(post, false));
  document.querySelector('#post').hidden = false;

  if (!window.markdownit || !window.texmath || !window.katex) {
    content.append(element('pre', markdown, 'markdown-source'));
    status.textContent = 'The renderer is unavailable. Showing the Markdown source.';
    return;
  }

  const renderer = window.markdownit({ html: false }).use(window.texmath, {
    engine: window.katex,
    delimiters: 'dollars',
    katexOptions: { trust: false }
  });
  content.innerHTML = renderer.render(markdown);
  status.hidden = true;
}

async function main() {
  try {
    const response = await fetchBlogFile('posts.json');
    const posts = await response.json();
    if (list) {
      showList(posts);
    } else {
      await showPost(posts);
    }
  } catch (error) {
    console.error(error);
    status.textContent = list
      ? 'Could not load the posts. Refresh to try again.'
      : 'Could not load this post. Refresh to try again.';
  }
}

main();
