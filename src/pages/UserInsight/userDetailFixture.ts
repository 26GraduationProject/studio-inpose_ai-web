const userDetailFixture = {
  userId: 100001,
  nickname: "fixture_user",
  profileImage: "/images/user/user-01.jpg",
  sex: "female",
  type: "model",
  countryId: 2,
  area: [{ name: "서울" }, { name: "경기" }],
  accountState: "normal",
  membershipType: "all",
  recentFeedClusters: [
    {
      clusterId: 11,
      modelId: 20260605,
      viewCount: 42,
      exampleImages: [
        "/images/grid-image/image-01.png",
        "/images/grid-image/image-02.png",
        "/images/grid-image/image-03.png",
      ],
    },
    {
      clusterId: 7,
      modelId: 20260605,
      viewCount: 28,
      exampleImages: [
        "/images/grid-image/image-04.png",
        "/images/grid-image/image-05.png",
        "/images/grid-image/image-06.png",
      ],
    },
    {
      clusterId: 3,
      modelId: 20260605,
      viewCount: 13,
      exampleImages: [],
    },
  ],
  recentRecruitClusters: [
    {
      clusterId: 23,
      modelId: 20260500,
      viewCount: 19,
    },
    {
      clusterId: 12,
      modelId: 20260500,
      viewCount: 11,
    },
    {
      clusterId: -1,
      modelId: 20260500,
      viewCount: 4,
    },
  ],
};

export default userDetailFixture;
