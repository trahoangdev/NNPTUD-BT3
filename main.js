const API_URL = 'http://localhost:3000';

// Initialize
window.onload = function () {
    loadPosts();
    loadComments();
};

// --- POSTS ---

async function loadPosts() {
    try {
        let res = await fetch(`${API_URL}/posts`);
        let posts = await res.json();
        let body = document.getElementById('post-body');
        body.innerHTML = "";
        for (const post of posts) {
            body.innerHTML += convertPostToHTML(post);
        }
    } catch (error) {
        console.error("Error loading posts:", error);
    }
}

function convertPostToHTML(post) {
    const isDeleted = post.isDeleted;
    const rowClass = isDeleted ? 'deleted' : '';

    let actionBtn;
    if (isDeleted) {
        actionBtn = `<button class="restore-btn" onclick="restorePost('${post.id}')">Restore</button>`;
    } else {
        actionBtn = `<button class="delete-btn" onclick="softDeletePost('${post.id}')">Delete</button>`;
    }

    return `<tr class="${rowClass}">
        <td>${post.id}</td>
        <td>${post.title}</td>
        <td>${post.views}</td>
        <td>
            <button class="edit-btn" onclick="editPost('${post.id}')">Edit</button>
            ${actionBtn}
        </td>
    </tr>`;
}

async function editPost(id) {
    let res = await fetch(`${API_URL}/posts/${id}`);
    let post = await res.json();
    document.getElementById('id_txt').value = post.id;
    document.getElementById('title_txt').value = post.title;
    document.getElementById('views_txt').value = post.views;
}

function clearPostInput() {
    document.getElementById('id_txt').value = "";
    document.getElementById('title_txt').value = "";
    document.getElementById('views_txt').value = "";
}

async function savePost() {
    let id = document.getElementById("id_txt").value;
    let title = document.getElementById("title_txt").value;
    let views = document.getElementById('views_txt').value;

    if (!id) {
        // Create New
        await createPost(title, views);
    } else {
        // Update
        await updatePost(id, title, views);
    }
}

async function createPost(title, views) {
    // Calculate Max ID
    let res = await fetch(`${API_URL}/posts`);
    let posts = await res.json();
    let maxId = 0;
    posts.forEach(p => {
        let currentId = parseInt(p.id);
        if (currentId > maxId) maxId = currentId;
    });
    let newId = (maxId + 1).toString();

    let resPOST = await fetch(`${API_URL}/posts`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            id: newId,
            title: title,
            views: views,
            isDeleted: false
        })
    });

    if (resPOST.ok) {
        console.log("Post created successfully");
        clearPostInput();
        loadPosts();
    }
}

async function updatePost(id, title, views) {
    let resPATCH = await fetch(`${API_URL}/posts/${id}`, {
        method: 'PATCH',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            title: title,
            views: views
        })
    });

    if (resPATCH.ok) {
        console.log("Post updated successfully");
        clearPostInput();
        loadPosts();
    }
}

async function softDeletePost(id) {
    if (!confirm("Are you sure you want to delete this post?")) return;

    let resPATCH = await fetch(`${API_URL}/posts/${id}`, {
        method: 'PATCH',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            isDeleted: true
        })
    });

    if (resPATCH.ok) {
        console.log("Post soft deleted successfully");
        loadPosts();
    }
}

async function restorePost(id) {
    let resPATCH = await fetch(`${API_URL}/posts/${id}`, {
        method: 'PATCH',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            isDeleted: false
        })
    });

    if (resPATCH.ok) {
        console.log("Post restored successfully");
        loadPosts();
    }
}

// --- COMMENTS ---

async function loadComments() {
    try {
        let res = await fetch(`${API_URL}/comments`);
        let comments = await res.json();
        let body = document.getElementById('comment-body');
        body.innerHTML = "";
        for (const comment of comments) {
            body.innerHTML += convertCommentToHTML(comment);
        }
    } catch (error) {
        console.error("Error loading comments:", error);
    }
}

function convertCommentToHTML(comment) {
    const isDeleted = comment.isDeleted;
    const rowClass = isDeleted ? 'deleted' : '';

    let actionBtn;
    if (isDeleted) {
        actionBtn = `<button class="restore-btn" onclick="restoreComment('${comment.id}')">Restore</button>`;
    } else {
        actionBtn = `<button class="delete-btn" onclick="softDeleteComment('${comment.id}')">Delete</button>`;
    }

    return `<tr class="${rowClass}">
        <td>${comment.id}</td>
        <td>${comment.text}</td>
        <td>${comment.postId}</td>
        <td>
            <button class="edit-btn" onclick="editComment('${comment.id}')">Edit</button>
            ${actionBtn}
        </td>
    </tr>`;
}

async function editComment(id) {
    let res = await fetch(`${API_URL}/comments/${id}`);
    let comment = await res.json();
    document.getElementById('comment_id_txt').value = comment.id;
    document.getElementById('comment_text_txt').value = comment.text;
    document.getElementById('comment_postId_txt').value = comment.postId;
}

function clearCommentInput() {
    document.getElementById('comment_id_txt').value = "";
    document.getElementById('comment_text_txt').value = "";
    document.getElementById('comment_postId_txt').value = "";
}

async function saveComment() {
    let id = document.getElementById("comment_id_txt").value;
    let text = document.getElementById("comment_text_txt").value;
    let postId = document.getElementById('comment_postId_txt').value;

    if (!id) {
        await createComment(text, postId);
    } else {
        await updateComment(id, text, postId);
    }
}

async function createComment(text, postId) {
    let res = await fetch(`${API_URL}/comments`);
    let comments = await res.json();
    let maxId = 0;
    comments.forEach(c => {
        let currentId = parseInt(c.id);
        if (currentId > maxId) maxId = currentId;
    });
    let newId = (maxId + 1).toString();

    let resPOST = await fetch(`${API_URL}/comments`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            id: newId,
            text: text,
            postId: postId,
            isDeleted: false
        })
    });

    if (resPOST.ok) {
        console.log("Comment created successfully");
        clearCommentInput();
        loadComments();
    }
}

async function updateComment(id, text, postId) {
    let resPATCH = await fetch(`${API_URL}/comments/${id}`, {
        method: 'PATCH',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            text: text,
            postId: postId
        })
    });

    if (resPATCH.ok) {
        console.log("Comment updated successfully");
        clearCommentInput();
        loadComments();
    }
}

async function softDeleteComment(id) {
    if (!confirm("Are you sure you want to delete this comment?")) return;

    let resPATCH = await fetch(`${API_URL}/comments/${id}`, {
        method: 'PATCH',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            isDeleted: true
        })
    });

    if (resPATCH.ok) {
        console.log("Comment soft deleted successfully");
        loadComments();
    }
}

async function restoreComment(id) {
    let resPATCH = await fetch(`${API_URL}/comments/${id}`, {
        method: 'PATCH',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            isDeleted: false
        })
    });

    if (resPATCH.ok) {
        console.log("Comment restored successfully");
        loadComments();
    }
}
