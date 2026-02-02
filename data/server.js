// server.js
const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 4000;

// Netlify 도메인에서 호출 허용 (개발 단계에서는 * 써도 괜찮음)
app.use(
  cors({
    origin: "*", // 나중에 'https://pohang-branch.netlify.app' 로 바꿔도 됨
  })
);

// JSON 요청 body 파싱
app.use(express.json());

// 데이터 파일 경로
const DATA_FILE = path.join(__dirname, "data", "posts.json");

// 파일에서 게시글 목록 읽기
function loadPosts() {
  try {
    const text = fs.readFileSync(DATA_FILE, "utf-8");
    return JSON.parse(text);
  } catch (err) {
    console.error("❌ 게시글 읽기 오류:", err);
    return [];
  }
}

// 게시글 목록 저장
function savePosts(posts) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(posts, null, 2), "utf-8");
}

// 🎯 1) 전체 게시글 목록 가져오기
app.get("/posts", (req, res) => {
  const posts = loadPosts();

  // 최신 글이 위로 오게 정렬 (id 기준 내림차순)
  posts.sort((a, b) => b.id - a.id);

  res.json(posts);
});

// 🎯 2) 새 게시글 작성
app.post("/posts", (req, res) => {
  const { title, content } = req.body;

  if (!title || !content) {
    return res
      .status(400)
      .json({ error: "title과 content는 필수입니다." });
  }

  const posts = loadPosts();
  const nextId = posts.length > 0 ? posts[posts.length - 1].id + 1 : 1;

  const newPost = {
    id: nextId,
    title,
    content,
    createdAt: new Date().toISOString(),
  };

  posts.push(newPost);
  savePosts(posts);

  res.status(201).json(newPost);
});

// 🎯 3) 단일 게시글 조회 (optional)
app.get("/posts/:id", (req, res) => {
  const id = Number(req.params.id);
  const posts = loadPosts();
  const post = posts.find((p) => p.id === id);

  if (!post) {
    return res.status(404).json({ error: "게시글을 찾을 수 없습니다." });
  }

  res.json(post);
});

// 🎯 4) 게시글 삭제 (나중용)
app.delete("/posts/:id", (req, res) => {
  const id = Number(req.params.id);
  const posts = loadPosts();
  const index = posts.findIndex((p) => p.id === id);

  if (index === -1) {
    return res.status(404).json({ error: "게시글을 찾을 수 없습니다." });
  }

  posts.splice(index, 1);
  savePosts(posts);

  res.json({ success: true });
});

// 서버 실행
app.listen(PORT, () => {
  console.log(`✅ 게시글 서버가 http://localhost:${PORT} 에서 실행 중입니다.`);
});
