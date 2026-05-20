# AGENTS.md

이 저장소는 TailAdmin React 템플릿을 기반으로 한 관리자 웹입니다. TailAdmin 예시 페이지와 컴포넌트가 많이 남아 있지만, 현재 실제 업무 흐름은 `src/pages/FeedAi`를 중심으로 작성되어 있습니다. 새 기능을 개발할 때는 TailAdmin 데모 구조를 그대로 확장하기보다, `FeedAi`의 `ViewController`/`View` 분리 패턴을 기준으로 작업하세요.

## 프로젝트 개요

- 프레임워크: Vite, React 19, TypeScript, Tailwind CSS v4
- 패키지 매니저: `package-lock.json`이 있으므로 기본은 `npm` 사용
- 앱 진입점: `src/main.tsx` -> `src/App.tsx`
- 라우팅: `react-router-dom`
- 인증: `localStorage.token` 존재 여부를 `src/routes/RequireAuth.tsx`에서 확인
- API 기본 주소: `src/api/apiUtils.js`의 `baseAddress = import.meta.env.VITE_SERVER_PORT + "/api"`
- 정적 배포 서버: `app.js`가 `dist`를 Express로 서빙하고 모든 경로를 `index.html`로 돌립니다.

## 명령어

- 개발 서버: `npm run dev`  
  Vite 설정상 기본 포트는 `5173`입니다.
- 프로덕션 빌드: `npm run build`
- 린트: `npm run lint`
- 빌드 산출물 확인용 서버: `npm run preview`

현재 `npm run build`는 성공합니다. 빌드 중 `@react-jvectormap/core`의 `eval` 경고, Tailwind/CSS minify 경고, 큰 번들 경고가 나올 수 있는데 TailAdmin 잔여 의존성에서 오는 알려진 경고입니다.

## 디렉터리 역할

- `src/pages/FeedAi`: 피드 AI 업무 페이지. 클러스터 JSON 업로드, 피드 ID 그룹핑, 페이지 단위 피드 조회, 이미지 그리드를 담당합니다.
- `src/pages/RecruitAi`: 리크루트 AI 업무 페이지. 세그먼트 JSON 업로드, `clusters[].posts[].recruitId` 그룹핑, 페이지 단위 recruit 조회, 표 렌더링을 담당합니다.
- `src/pages/FeedDetail`: 피드 상세용 View/Controller 예시가 있지만, `src/App.tsx`의 `/feed/detail/:feedId` 라우트는 현재 주석 처리되어 있습니다.
- `src/api/list`: API 엔드포인트별 래퍼. `call()`을 직접 쓰지 말고 이 폴더에 작은 래퍼를 만든 뒤 Controller에서 호출하세요.
- `src/components`: TailAdmin 컴포넌트와 프로젝트 공통 컴포넌트가 섞여 있습니다. 업무 페이지에서는 `TableView`, `FilterView`, `ModalView`, `PagerView`, `Box1`, `Button1` 같은 프로젝트 공통 컴포넌트를 우선 재사용하세요.
- `src/layout`: TailAdmin 기반 앱 레이아웃, 사이드바, 헤더.
- `src/context`: 테마/사이드바 상태.
- `src/utils/ThumbnailManager.tsx`: S3 URL과 CloudFront URL 변환, 썸네일 파라미터 생성을 담당합니다.
- `public/images`: TailAdmin 이미지와 프로젝트 아이콘이 같이 있습니다.
- `dist`: 빌드 산출물입니다. 직접 수정하지 마세요.

## 라우팅과 레이아웃

`src/App.tsx`는 현재 다음 흐름을 가집니다.

- `/login`: 공개 로그인 페이지, `LoginViewController` 사용
- `/`: `RequireAuth`와 `AppLayout` 아래에서 `FeedAiViewController` 렌더
- `/recruit-ai`: `RequireAuth`와 `AppLayout` 아래에서 `RecruitAiViewController` 렌더
- TailAdmin 데모 라우트들: 별도 `AppLayout` 아래에 남아 있음
- `/feed/detail/:feedId`: `FeedAi`에서 새 탭으로 열고 있지만 실제 라우트는 현재 주석 처리됨

새 업무 페이지를 추가할 때는 다음을 함께 확인하세요.

1. `src/pages/{PageName}/{PageName}ViewController.tsx`와 `View.tsx` 생성
2. `src/App.tsx`의 인증이 필요한 라우트 안에 추가
3. 사이드바에 노출해야 하면 `src/layout/AppSidebar.tsx`의 `navItems`에 추가
4. 상세 페이지처럼 새 탭으로 여는 경로는 반드시 실제 라우트도 활성화

## View/Controller 표준

새 페이지는 `FeedAi` 구조를 따릅니다.

- `*ViewController.tsx`
  - `useState`, `useEffect`, `useMemo`, `useParams`, `useNavigate` 등 상태/라우팅 로직 담당
  - API 호출 담당
  - 서버 응답을 화면 모델로 변환
  - 페이지네이션, 탭, 모달 열림 상태, toast 처리 담당
  - 마지막에 `<PageView state={{...}} onClick={{...}} onChange={{...}} />` 형태로 렌더
- `*View.tsx`
  - JSX와 Tailwind 클래스 중심의 presentational component
  - API, `localStorage`, URL 파라미터 접근 금지
  - 데이터 가공은 최소화하고, Controller에서 받은 `state`와 handler만 사용
  - props 타입은 View 파일에서 명시

권장 형태:

```tsx
export default function ExampleViewController() {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<ExampleItem[]>([]);

  async function onClickSearch() {
    // API 호출과 데이터 가공은 Controller에서 처리
  }

  return (
    <ExampleView
      state={{ loading, data }}
      onClick={{ onClickSearch }}
      onChange={{}}
    />
  );
}
```

```tsx
export default function ExampleView({ state, onClick, onChange }: Props) {
  return (
    <div className="space-y-6">
      {/* 렌더링만 담당 */}
    </div>
  );
}
```

## FeedAi 동작 기준

`src/pages/FeedAi/FeedAiViewController.tsx`의 현재 핵심 흐름:

- 업로드 파일은 JSON만 받습니다.
- JSON 예상 구조:
  - `metadata.total_samples`
  - `metadata.num_clusters`
  - `metadata.noise_count`
  - `metadata.algorithm`
  - `results[]`
  - `results[].feed_id`
  - `results[].cluster_label`
  - `results[].sample_index`
  - `results[].filename`
- `cluster_label` 기준으로 그룹핑합니다.
- 각 클러스터 안에서는 `sample_index` 기준으로 정렬합니다.
- 같은 `feed_id`가 중복되면 처음 등장한 순서를 유지해 dedupe합니다.
- 페이지 크기는 `PAGE_SIZE = 100`입니다.
- 현재 클러스터의 페이지에 해당하는 feed id만 `GetFeedClusterAPI(pagedFeedIds)`로 조회합니다.
- API 응답의 `image`는 문자열 배열 또는 `{ image: string }` 객체 배열을 모두 처리합니다.
- 이미지는 `ThumbnailManager.getThumbnailImage(firstImageUrl, 1)`로 썸네일 URL을 만듭니다.
- 상세 이동은 `window.open("/feed/detail/{feedId}", "_blank", "noopener,noreferrer")`입니다.

FeedAi를 수정할 때는 원본 JSON 순서, 클러스터 정렬, dedupe, 페이지 크기, 썸네일 변환 규칙을 깨지 않도록 주의하세요.

## RecruitAi 동작 기준

`src/pages/RecruitAi/RecruitAiViewController.tsx`의 현재 핵심 흐름:

- 업로드 파일은 JSON만 받습니다.
- JSON 예상 구조:
  - `recruit_type`
  - `file_stem`
  - `k`
  - `silhouette_score`
  - `clusters[]`
  - `clusters[].cluster_id`
  - `clusters[].segment_traits`
  - `clusters[].post_count`
  - `clusters[].posts[]`
  - `clusters[].posts[].recruitId`
  - `clusters[].posts[].text`
- `cluster_id` 기준으로 탭을 만듭니다.
- 각 클러스터 안에서는 `posts` 원본 순서를 유지합니다.
- 같은 `recruitId`가 중복되면 처음 등장한 순서를 유지해 dedupe합니다.
- 페이지 크기는 `PAGE_SIZE = 100`입니다.
- 현재 클러스터의 페이지에 해당하는 recruit id만 `GetRecruitClusterAPI(pagedRecruitIds)`로 조회합니다.
- `/recruit/cluster` API는 `recruitId` query를 JSON 문자열 배열로 받으며, 응답은 `recruitId`, `title`, `payment`, `type`, `userType`을 기대합니다.
- View에서는 API 응답 데이터와 JSON의 `text`를 `recruitId` 기준으로 병합해 표로 표시합니다.

RecruitAi를 수정할 때는 세그먼트 JSON의 원본 순서, dedupe, 페이지 크기, API의 `recruitId` 파라미터명을 깨지 않도록 주의하세요.

## API 래퍼 규칙

API는 `src/api/apiUtils.js`의 `call(method, url, data, token)`을 통해 호출합니다.

- GET/DELETE 요청은 `data`가 query string으로 붙습니다.
- POST/PUT 류 요청은 `application/x-www-form-urlencoded;charset=UTF-8` body로 전송됩니다.
- 배열 값은 `createFormBody()`에서 JSON 문자열로 인코딩됩니다.
- 인증 토큰은 각 API 래퍼에서 `localStorage.getItem("token")`으로 읽어 `Authorization: Bearer ...`에 넣습니다.
- 성공 반환 형태는 `{ isSuccessful: true, data }`입니다.
- 실패 반환 형태는 `{ isSuccessful: false, data }`이고, 보통 `toast.error(res.data.message)`를 호출합니다.
- 파일 업로드는 `PostUploadAPI.js`처럼 `FormData`를 직접 사용합니다.

새 API를 만들 때는 `src/api/list/GetSomethingAPI.js`, `PostSomethingAPI.js`, `PutSomethingAPI.js`처럼 엔드포인트 단위 파일을 만들고 Controller에서는 그 래퍼만 import하세요.

## 공통 컴포넌트 계약

`TableView`

- `header` 컬럼 타입은 `"text" | "badge" | "image"`입니다.
- `dataKey`는 row key와 선택 ID 계산에 쓰입니다.
- 페이지는 0-based입니다.
- 클릭 가능한 컬럼은 `onClick: true`로 두고 `onClickData(columnKey, row)`에서 처리합니다.

`FilterView`

- 지원 타입: `radio`, `checkbox`, `dropdown`, `search`, `date`, `dateTime`, `text`, `textarea`, `upload`, `image`, `youtube`
- `onChange`와 `onApply`는 화면 모델이 아니라 build된 payload 객체를 넘깁니다.
- `image` 타입은 `option` 전체를 반환합니다.
- `date`/`dateTime` 타입은 `option[].key`를 payload key로 사용합니다.

`ModalView`

- 내부에서 `FilterView`를 렌더합니다.
- 하단 버튼 클릭 시 `onClickButton(key, data)`가 호출됩니다.
- 여기서 `data`는 실제로 `FilterView`가 build한 payload 객체입니다. 타입 선언과 실제 값이 다를 수 있으니 사용할 때 콘솔/호출부를 확인하세요.

`PagerView`

- `page`는 0-based입니다.
- `totalCount`와 `pageSize`로 전체 페이지를 계산합니다.
- `onClickPage(nextPage)`만 상위로 넘깁니다.

## 스타일 가이드

- TailAdmin/Tailwind 클래스 패턴을 유지하세요.
- 업무 페이지 컨테이너는 보통 `space-y-6`로 구성합니다.
- 패널은 기존처럼 `rounded-xl border border-gray-200 bg-white dark:border-white/10 dark:bg-white/5` 계열을 사용합니다.
- 다크 모드 클래스는 새 UI에도 함께 넣습니다.
- 브랜드 색상은 `bg-brand-500`, `text-brand-500` 등 `src/index.css`의 테마 토큰을 사용합니다.
- 새 UI 라이브러리나 CSS 체계를 추가하지 마세요.
- TailAdmin 데모 컴포넌트는 참고용으로 두되, 업무 로직을 데모 페이지 폴더에 섞지 마세요.

## 현재 주의점

- `README.md`는 아직 TailAdmin 원본 설명입니다. 프로젝트 실제 구조는 이 파일을 우선하세요.
- `main.tsx`와 `App.tsx`가 모두 `ThemeProvider`를 감쌉니다. 새 provider를 추가하기 전에 중복 여부를 확인하세요.
- `vite.config.ts`와 `vite.config.js`가 같이 있으며 내용이 거의 같습니다. Vite 설정을 바꿀 때는 둘의 불일치가 생기지 않게 처리하세요.
- `FeedDetailViewController.tsx`는 `GetFeedDetailAPI`, `GetUserAPI`, `GetReportAPI` 등 현재 `src/api/list`에 없는 래퍼를 import합니다. 라우트를 다시 활성화하거나 상세 페이지를 손볼 때는 필요한 API 파일을 먼저 추가하세요.
- `FeedAiViewController.tsx`의 `fileInputRef`는 현재 사용되지 않습니다. 해당 파일을 만질 때 정리해도 됩니다.
- `GetAdminMeAPI`가 import만 되고 사용되지 않는 곳이 있습니다. 파일을 수정할 때 사용 여부를 같이 정리하세요.

## 작업 전 체크리스트

1. `rg`로 기존 페이지, API, 컴포넌트 사용례를 먼저 찾습니다.
2. 새 업무 화면은 `ViewController`/`View` 두 파일로 분리합니다.
3. API 호출은 `src/api/list` 래퍼를 통해서만 합니다.
4. 페이지네이션은 0-based로 맞춥니다.
5. TailAdmin 잔여 예시 파일은 요청 없이 대량 삭제하지 않습니다.
6. 작업 후 최소 `npm run build`를 실행해 라우팅/import 문제가 없는지 확인합니다.
