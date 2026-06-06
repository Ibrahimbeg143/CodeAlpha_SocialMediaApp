const API = '';
let token = localStorage.getItem('token');
let currentUser = JSON.parse(localStorage.getItem('user') || 'null');

// Show/hide auth forms
function showRegister() {
  document.getElementById('login-form').style.display = 'none';
  document.getElementById('register-form').style.display = 'block';
}

function showLogin() {
  document.getElementById('register-form').style.display = 'none';
  document.getElementById('login-form').style.display = 'block';
}

// Register
async function register() {
  const username = document.getElementById('reg-username').value;
  const email = document.getElementById('reg-email').value;
  const password = document.getElementById('reg-password').value;

  const res = await fetch('/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, email, password })
  });
  const data = await res.json();
  if (res.ok) {
    alert('Registered successfully! Please login.');
    showLogin();
  } else {
    alert(data.message);
  }
}

// Login
async function login() {
  const email = document.getElementById('login-email').value;
  const password = document.getElementById('login-password').value;

  const res = await fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  });
  const data = await res.json();
  if (res.ok) {
    token = data.token;
    currentUser = data.user;
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(currentUser));
    showApp();
  } else {
    alert(data.message);
  }
}

// Logout
function logout() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  token = null;
  currentUser = null;
  document.getElementById('app-section').style.display = 'none';
  document.getElementById('auth-section').style.display = 'flex';
}

// Show main app
function showApp() {
  document.getElementById('auth-section').style.display = 'none';
  document.getElementById('app-section').style.display = 'block';
  document.getElementById('nav-username').textContent = '👤 ' + currentUser.username;
  loadPosts();
}

// Create post
async function createPost() {
  const text = document.getElementById('post-text').value;
  if (!text.trim()) return alert('Write something first!');

  const res = await fetch('/api/posts', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + token
    },
    body: JSON.stringify({ text })
  });

  if (res.ok) {
    document.getElementById('post-text').value = '';
    loadPosts();
  }
}

// Load all posts
async function loadPosts() {
  const res = await fetch('/api/posts', {
    headers: { 'Authorization': 'Bearer ' + token }
  });
  const posts = await res.json();
  const feed = document.getElementById('posts-feed');
  feed.innerHTML = '';
  posts.forEach(post => {
    feed.innerHTML += `
      <div class="post-card">
        <div class="post-header">
          <div class="avatar">${post.user.username[0].toUpperCase()}</div>
          <div>
            <div class="post-username">${post.user.username}</div>
            <div class="post-time">${new Date(post.createdAt).toLocaleString()}</div>
          </div>
        </div>
        <div class="post-text">${post.text}</div>
        <div class="post-actions">
          <button onclick="likePost('${post._id}')">❤️ ${post.likes.length} Likes</button>
          <button onclick="toggleComments('${post._id}')">💬 ${post.comments.length} Comments</button>
        </div>
        <div class="comments-section" id="comments-${post._id}" style="display:none">
          ${post.comments.map(c => `
            <div class="comment"><strong>${c.user.username}:</strong> ${c.text}</div>
          `).join('')}
          <div class="comment-input">
            <input type="text" id="comment-input-${post._id}" placeholder="Write a comment..." />
            <button onclick="addComment('${post._id}')">Send</button>
          </div>
        </div>
      </div>
    `;
  });
}

// Like post
async function likePost(postId) {
  await fetch(`/api/posts/${postId}/like`, {
    method: 'PUT',
    headers: { 'Authorization': 'Bearer ' + token }
  });
  loadPosts();
}

// Toggle comments
function toggleComments(postId) {
  const section = document.getElementById(`comments-${postId}`);
  section.style.display = section.style.display === 'none' ? 'block' : 'none';
}

// Add comment
async function addComment(postId) {
  const text = document.getElementById(`comment-input-${postId}`).value;
  if (!text.trim()) return;

  await fetch(`/api/posts/${postId}/comment`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + token
    },
    body: JSON.stringify({ text })
  });
  loadPosts();
}

// Auto login if token exists
if (token && currentUser) {
  showApp();
}