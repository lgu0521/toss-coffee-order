import {
  Assets,
  Border,
  colors,
  ListHeader,
  Paragraph,
  Post,
  Top,
  Checkbox,
  SelectBottomSheet,
  ListRow,
  Spacing,
  GridList,
  NavigationBar,
  Flex,
  NumericSpinner,
  Badge,
  FixedBottomCTA,
} from 'tosslib';

export function DetailPage() {
  return (
    <div>
      <NavigationBar left={<Assets.Icon name="icon-arrow-left-mono" shape={{ width: 32, height: 32 }} />} />
      <Spacing size={20} />
      <Assets.Image
        shape={{ width: 170 }}
        src="https://static.toss.im/3d-emojis/u1F31E.png"
        style={{ display: 'block', margin: '0 auto' }}
      />
      <Top
        title={<Top.TitleParagraph color={colors.grey900}>아메리카노</Top.TitleParagraph>}
        subtitle={<Top.SubTitleParagraph>콜롬비아 원두를 써서 고소하고 쌉쌀한 맛이 특징이에요.</Top.SubTitleParagraph>}
      />
      <Post.H2 paddingBottom={24}>
        <Flex direction="row" justifyContent="space-between" alignItems="center">
          <Paragraph.Text>4,500원</Paragraph.Text>
          <NumericSpinner number={0} onNumberChange={() => {}} />
        </Flex>
      </Post.H2>
      <Border height={16} />
      <ListHeader
        title={
          <ListHeader.TitleParagraph color={colors.grey800} fontWeight="bold">
            온도
            <Badge css={{ marginLeft: 8 }}>필수</Badge>
          </ListHeader.TitleParagraph>
        }
      />
      <GridList column={2}>
        <GridList.Item image={<Assets.Icon name="icon-emoji-fire" />} checked>
          HOT
        </GridList.Item>
        <GridList.Item image={<Assets.Icon name="icon-snow" />}>ICE</GridList.Item>
      </GridList>

      <Spacing size={16} />
      <Border height={1} />

      <ListHeader
        title={
          <ListHeader.TitleParagraph color={colors.grey800} fontWeight="bold">
            진하기
          </ListHeader.TitleParagraph>
        }
      />
      <SelectBottomSheet
        title="진하기를 선택해주세요"
        onChange={value => {
          console.log(value);
        }}
        value={'옵션1'}
      >
        <SelectBottomSheet.Option value="옵션1">
          <ListRow
            contents={<ListRow.Texts type="1RowTypeA" top="옵션 1" topProps={{ color: colors.grey700 }} />}
            withPadding={false}
          />
        </SelectBottomSheet.Option>
        <SelectBottomSheet.Option value="옵션2">
          <ListRow
            contents={
              <ListRow.Texts
                type="2RowTypeA"
                top="옵션 2"
                topProps={{ color: colors.grey700 }}
                bottom={'+500원'}
                bottomProps={{ color: colors.grey700 }}
              />
            }
            withPadding={false}
          />
        </SelectBottomSheet.Option>
        <SelectBottomSheet.Option value="옵션3">
          <ListRow
            contents={
              <ListRow.Texts
                type="2RowTypeA"
                top="옵션 3"
                topProps={{ color: colors.grey700 }}
                bottom={'+1,000원'}
                bottomProps={{ color: colors.grey700 }}
              />
            }
            withPadding={false}
          />
        </SelectBottomSheet.Option>
      </SelectBottomSheet>

      <Spacing size={16} />
      <Border height={1} />

      <ListHeader
        title={
          <ListHeader.TitleParagraph color={colors.grey800} fontWeight="bold">
            추가 옵션 (최대 2개)
          </ListHeader.TitleParagraph>
        }
      />
      <ListRow
        contents={
          <ListRow.Texts
            type="2RowTypeA"
            top="설탕 시럽 추가"
            topProps={{ color: colors.grey800 }}
            bottom="+0원"
            bottomProps={{ color: colors.grey600 }}
          />
        }
        right={<Checkbox.Line checked={true} size={30} />}
      />
      <ListRow
        contents={
          <ListRow.Texts
            type="2RowTypeA"
            top="바닐라 시럽 추가"
            topProps={{ color: colors.grey800 }}
            bottom="+500원"
            bottomProps={{ color: colors.grey600 }}
          />
        }
        right={<Checkbox.Line checked={false} size={30} />}
      />
      <ListRow
        contents={
          <ListRow.Texts
            type="2RowTypeA"
            top="휘핑크림 추가"
            topProps={{ color: colors.grey800 }}
            bottom="+500원"
            bottomProps={{ color: colors.grey600 }}
          />
        }
        right={<Checkbox.Line checked={true} size={30} />}
      />
      <Spacing size={80} />
      <FixedBottomCTA>2개 9,000원 담기</FixedBottomCTA>
    </div>
  );
}
