# 기말 촬영용 가짜 AI 채팅

## 답변 고치기
- **`src/scripts.js` 하나만 수정하면 됨.** 사용법은 파일 맨 위 설명 참고
- `dist/` 폴더 안의 `index-xxxx.js`는 자동으로 만들어지는 파일이라 고치지 말 것 (빌드할 때마다 덮어써짐)

## 주소
- A: `.../?p=a`
- B: `.../?p=b`
- C: `.../?p=c`

## 촬영 컨트롤 (숨김)
화면 위 **"Nova 4o"를 빠르게 세 번** 누르면 열림
- 사람(A/B/C) 바꾸기
- 다음에 나갈 답변(장면) 고르기
- 대화 지우기 / 처음부터

## 내 컴퓨터에서 보기
```
npm install      # 처음 한 번만
npm run dev      # 터미널에 나오는 Network 주소를 폰에서 열기 (같은 와이파이)
```

## 배포 (GitHub Pages)
1. 이 폴더를 GitHub 저장소(Public)에 푸시
2. 저장소 Settings → Pages → Source를 **GitHub Actions**로
3. 이후 main에 푸시할 때마다 자동 배포 → `https://아이디.github.io/저장소이름/?p=a`
