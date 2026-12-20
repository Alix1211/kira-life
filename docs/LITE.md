# R03 배포용 자산

Node 22 이상에서 저장소 루트 기준으로 실행한다. 원본 assets 폴더와 data의 PNG 매핑은 보관용으로 유지한다.

    node tools/build.cjs
    node tools/build.cjs --offline
    node tools/check-assets.cjs

웹은 깨끗한 빌드에서 나온 dist/web 내용만 HTTP로 배포한다. 루트 index.html은 개발용이며 원본 경로를 사용한다. dist/web/assets/packed의 파일명은 압축 후 SHA-256 앞 24자리다. 이전 빌드가 있는 환경에서는 새 배포 전에 별도 새 체크아웃에서 빌드해 과거 파일이 섞이지 않게 한다. 서버에서 .bin에 Content-Encoding gzip을 강제로 지정하지 않는다. 앱이 모델을 요청할 때 필요한 파일을 풀며 브라우저의 DecompressionStream 지원이 필요하다. 오프라인은 dist/Kira-Play.html 하나로 실행한다.

키라 집은 메시를 그대로 압축한다. 도자기만 텍스처를 무손실 WebP로 교체한 파생 파일을 사용한다. 재생성할 때만 sharp 0.35.5 환경에서 node tools/texture.cjs를 실행한다. 픽셀 차이가 있으면 실패한다. 원본이 바뀌면 기본적으로 원본을 사용한다. 파생 파일을 변경할 때는 tools/build.cjs의 원본과 파생 파일 SHA-256도 확인한다.

R03의 기본 초상화는 data/vn-portraits-*.json, 실내는 data/vn-rooms-*.json이다. 기존 PNG 전달 도구만으로 화면이 변경되지 않는다. 새 표정을 연결할 때는 해당 팩과 src/village-ui.js의 표정 선택 처리를 함께 검토한다. 웹은 여섯 팩을 시작 시 읽는다. 오프라인용 HTML은 팩을 내장한다. 실내 3D는 일러스트 뒤에서도 생성되므로 실제 활성 경로의 가구를 지우지 않는다.
