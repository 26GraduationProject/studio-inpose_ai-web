import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import GetUserAPI from "../../api/list/GetUserAPI";
import UserInsightListView from "./UserInsightListView";

const PAGE_SIZE = 20;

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

const typeLabel: Record<string, string> = {
  model: "모델",
  photo: "포토",
  beauty: "뷰티",
  company: "기업",
  normal: "미등록",
};

const sexLabel: Record<string, string> = {
  male: "남성",
  female: "여성",
  noneBinary: "알수없음",
};

const accountStateLabel: Record<string, string> = {
  normal: "활동중",
  pause: "정지",
  delete: "탈퇴",
};

const membershipTypeLabel: Record<string, string> = {
  none: "미가입",
  custom: "나만의 멤버십",
  all: "올인원 멤버십",
};

function formatCountry(countryId: string | number) {
  if (Number(countryId) === 1) return "미국";
  if (Number(countryId) === 2) return "한국";
  return countryId ?? "-";
}

function normalizeUser(row: any): UserRow {
  const userId = Number(row.userId ?? row.id ?? 0);

  return {
    userId,
    nickname: row.nickname ?? row.name ?? "-",
    type: typeLabel[row.type] ?? row.type ?? "-",
    sex: sexLabel[row.sex] ?? row.sex ?? "-",
    countryId: formatCountry(row.countryId),
    accountState: accountStateLabel[row.accountState] ?? row.accountState ?? "-",
    membershipType: membershipTypeLabel[row.membershipType] ?? row.membershipType ?? "-",
    createdAt: row.createdAt ?? row.createdDate ?? "-",
  };
}

export default function UserInsightListViewController() {
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [data, setData] = useState<UserRow[]>([]);
  const [page, setPage] = useState(0);
  const [totalCount, setTotalCount] = useState(0);
  const [search, setSearch] = useState({
    searchType: "userId",
    searchWord: "",
  });

  useEffect(() => {
    loadUsers(0, search);
  }, []);

  async function loadUsers(nextPage: number, nextSearch = search) {
    try {
      setLoading(true);
      setErrorMessage("");

      const result = await GetUserAPI(nextPage, nextSearch.searchType, nextSearch.searchWord);

      if (result?.isSuccessful) {
        const list = result.data?.list ?? result.data?.data ?? result.data ?? [];
        const normalized = Array.isArray(list) ? list.map(normalizeUser) : [];

        setData(normalized);
        setPage(nextPage);
        setTotalCount(result.data?.totalCount ?? normalized.length);
      } else {
        setErrorMessage("유저 목록을 불러오지 못했습니다.");
      }
    } catch (error) {
      console.error(error);
      setErrorMessage("유저 목록을 불러오는 중 오류가 발생했습니다.");
    } finally {
      setLoading(false);
    }
  }

  async function onApplySearch(payload: Record<string, any>) {
    const nextSearch = {
      searchType: payload.searchType ?? "userId",
      searchWord: payload.searchWord ?? "",
    };

    setSearch(nextSearch);
    await loadUsers(0, nextSearch);
  }

  async function onClickPage(nextPage: number) {
    await loadUsers(nextPage);
  }

  function onClickData(columnKey: string, row: UserRow) {
    if (columnKey !== "userId" && columnKey !== "nickname") return;
    navigate(`/user/detail/${row.userId}`);
  }

  return (
    <UserInsightListView
      state={{
        loading,
        errorMessage,
        data,
        page,
        pageSize: PAGE_SIZE,
        totalCount,
      }}
      onClick={{
        onApplySearch,
        onClickPage,
        onClickData,
      }}
    />
  );
}
