import { FixedBottomCTA, ListRow, Top, colors, Tab, Spacing } from 'tosslib';

export function MenuPage() {
  return (
    <>
      <Top title={<Top.TitleParagraph color={colors.grey900}>커피 사일로</Top.TitleParagraph>} />
      <Tab
        style={{ backgroundColor: colors.background }}
        onChange={value => {
          console.log(value);
        }}
      >
        <Tab.Item key="커피" value="커피" selected={true}>
          커피
        </Tab.Item>
        <Tab.Item key="음료" value="음료" selected={false}>
          음료
        </Tab.Item>
        <Tab.Item key="디저트" value="디저트" selected={false}>
          디저트
        </Tab.Item>
      </Tab>
      <ListRow
        left={<ListRow.Image src="https://static.toss.im/ml-product/coffee-area.png" style={{ marginRight: 16 }} />}
        contents={
          <ListRow.Texts
            type="2RowTypeA"
            top="아메리카노"
            topProps={{ color: colors.grey800, fontWeight: `bold` }}
            bottom="4,500원"
            bottomProps={{ color: colors.grey600 }}
          />
        }
      />
      <ListRow
        contents={
          <ListRow.Texts
            type="2RowTypeA"
            top="카페라떼"
            topProps={{ color: colors.grey800, fontWeight: `bold` }}
            bottom="5,000원"
            bottomProps={{ color: colors.grey600 }}
          />
        }
      />
      <Spacing size={80} />
      <FixedBottomCTA>5개 43,000원 장바구니 보기</FixedBottomCTA>
    </>
  );
}
