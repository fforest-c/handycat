# 🐈🐈‍⬛🐈🐈‍⬛🐈

# Handycat · 냥냥 작업실

과슈 느낌의 고양이와 함께하는 브라우저 인터랙션 샘플입니다.

이름을 정하거나 건너뛰고 털 무늬 6종 중 하나를 선택하세요. 이름이 있으면 빨간 목줄과 펜던트가 나타납니다. 털실 로딩 후 고양이가 등장합니다.

페이지를 클릭하고 키보드를 입력하면 냥냥펀치! 0.5초 이내 연속 입력 5회부터 난타, 21회부터 스팀 효과가 발생합니다. 키 표시 블록은 0.3초 동안 떠오릅니다. 마우스 이동과 클릭에도 반응합니다.

웹 샘플은 이 페이지가 활성화된 동안의 입력만 감지하며 키 입력을 저장하거나 전송하지 않습니다.

## 실행

index.html을 브라우저에서 열면 됩니다. 별도 설치가 필요 없습니다.

## 배포

Settings → Pages → Build and deployment → Source를 GitHub Actions로 선택하세요. main 푸시 또는 Actions → Deploy Nyangnyang Punch → Run workflow로 배포합니다.

배포 성공 후 주소: https://fforest-c.github.io/handycat/

## 점검

node --check app.js

node verify.cjs

체험 화면은 부위별 Canvas 애니메이션 프로토타입으로 첫 화면의 확정 샘플과 세부 표현이 다릅니다. 최종 앱에서는 부위별 그림 에셋으로 교체할 수 있습니다.
