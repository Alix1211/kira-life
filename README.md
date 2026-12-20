# 키라의 공방

마을과 공방을 오가며 채집, 제작, 던전 전투를 즐기는 3D RPG입니다.

## 공동 작업
- [일반 채팅용 작업 안내](docs/HANDOFF.md)
- [개발 현황](docs/PROGRESS.md)
- [메인 퀘스트](data/quests.json) · [개인 의뢰](data/personal.json) · [초상화 ID](data/portraits.json)

## 개발 및 실행
Node.js 22 이상에서 별도 패키지 설치 없이 실행합니다. 저장소 루트에서 다음 명령을 사용합니다.

    node tools/build.cjs
    node tools/build.cjs --offline

첫 명령은 배포용 index.html을 만듭니다. 웹 서버로 저장소 루트를 열면 본편이 실행됩니다. 두 번째는 미리보기를 포함한 dist/Kira-Play.html을 만듭니다. 더블클릭해서 실행할 수 있습니다. 웹과 로컬 저장은 분리됩니다.

src/order.json 순서로 JS 파일을 한 모듈로 결합합니다. 기존 함수 선언 순서와 후반부 재정의를 유지합니다. src/page.html은 화면과 스타일, vendor는 기존 라이브러리와 아이콘입니다. 소스와 data 변경 후 두 빌드를 실행하고 index.html도 함께 커밋합니다. 생성된 HTML만 직접 편집하면 다음 빌드에서 사라집니다.

웹용 파일과 assets 경로는 함께 배포합니다. dist와 Blender 원본은 Git에 올리지 않습니다.
