import FilterView from "../../components/FilterView";
import TableView from "../../components/TableView";

type UserRow = {
  userId: number;
  nickname: string;
  type: string;
  sex: string;
  countryId: string | number;
  accountState: string;
  membershipType: string;
  createdAt: string;
};

interface Props {
  state: {
    loading: boolean;
    errorMessage: string;
    data: UserRow[];
    page: number;
    pageSize: number;
    totalCount: number;
  };
  onClick: {
    onApplySearch: (payload: Record<string, any>) => void;
    onClickPage: (page: number) => void;
    onClickData: (columnKey: string, row: UserRow) => void;
  };
}

const searchFilter = [
  {
    title: "고급 검색",
    type: "search",
    key: "searchType",
    value: "searchWord",
    option: [
      { title: "유저아이디", value: "userId" },
      { title: "닉네임", value: "nickname" },
    ],
    selectedIndex: [0],
    default: [""],
  },
] as any;

const tableHeader = [
  { title: "User ID", key: "userId", type: "text", onClick: true, option: [] },
  { title: "닉네임", key: "nickname", type: "text", onClick: true, option: [] },
  { title: "유저 타입", key: "type", type: "text", onClick: false, option: [] },
  { title: "성별", key: "sex", type: "text", onClick: false, option: [] },
  { title: "국가", key: "countryId", type: "text", onClick: false, option: [] },
  { title: "계정 상태", key: "accountState", type: "text", onClick: false, option: [] },
  { title: "멤버십", key: "membershipType", type: "text", onClick: false, option: [] },
  { title: "가입일", key: "createdAt", type: "text", onClick: false, option: [] },
] as any;

export default function UserInsightListView({ state, onClick }: Props) {
  return (
    <div className="space-y-6">
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-white/10 dark:bg-white/5">
        <div className="border-b border-gray-100 px-6 py-4 dark:border-white/10">
          <h2 className="text-lg font-semibold text-gray-800 dark:text-white/90">
            유저 인사이트
          </h2>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            유저를 검색하고 최근 7일 클러스터 반응을 확인합니다.
          </p>
        </div>

        <div className="p-6">
          <FilterView
            data={searchFilter}
            onApply={onClick.onApplySearch}
            isShowApplyButton
          />
        </div>
      </div>

      {state.errorMessage && (
        <div className="rounded-xl border border-error-200 bg-error-50 px-6 py-4 text-sm text-error-600 dark:border-error-500/20 dark:bg-error-500/10 dark:text-error-400">
          {state.errorMessage}
        </div>
      )}

      {state.loading ? (
        <div className="flex min-h-[240px] items-center justify-center rounded-xl border border-gray-200 bg-white p-6 text-sm text-gray-500 dark:border-white/10 dark:bg-white/5 dark:text-gray-400">
          불러오는 중...
        </div>
      ) : (
        <TableView
          title="유저 목록"
          button={[] as any}
          isShowCheck={false}
          header={tableHeader}
          data={state.data}
          dataKey="userId"
          isShowPage
          page={state.page}
          totalCount={state.totalCount}
          pageSize={state.pageSize}
          onClickData={(columnKey, row) => onClick.onClickData(columnKey, row as UserRow)}
          onClickButton={() => {}}
          onClickPage={onClick.onClickPage}
        />
      )}
    </div>
  );
}
