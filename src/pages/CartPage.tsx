import { colors, ListRow, Assets, Spacing, NavigationBar, NumericSpinner, Flex, Toast, FixedBottomCTA } from 'tosslib';
import { overlay } from 'overlay-kit';

export function CartPage() {
  return (
    <div>
      <NavigationBar
        title="장바구니"
        left={<Assets.Icon name="icon-arrow-left-mono" shape={{ width: 32, height: 32 }} />}
      />
      <ListRow
        contents={
          <ListRow.Texts
            type="3RowTypeA"
            top="아메리카노"
            topProps={{ color: colors.grey800, fontWeight: `bold` }}
            middle={'ICE, 연하게, 설탕 시럽 추가, 휘핑크림 추가(+500원)'}
            middleProps={{ color: colors.grey600, fontSize: 13, fontWeight: 'medium' }}
            bottom="9,000원"
            bottomProps={{ color: colors.grey700, fontSize: 13, fontWeight: 'medium' }}
          />
        }
        right={<Assets.Icon name="icon-x-circle-mono" color={colors.grey400} />}
      />
      <Spacing size={16} />
      <Flex direction="row" justifyContent="flex-end" css={{ padding: '0 24px' }}>
        <NumericSpinner size="small" number={0} onNumberChange={() => {}} />
      </Flex>
      <Spacing size={8} />
      <ListRow
        contents={
          <ListRow.Texts
            type="3RowTypeA"
            top="아메리카노"
            topProps={{ color: colors.grey800, fontWeight: `bold` }}
            middle={'ICE, 연하게, 설탕 시럽 추가'}
            middleProps={{ color: colors.grey600, fontSize: 13, fontWeight: 'medium' }}
            bottom="4,500원"
            bottomProps={{ color: colors.grey700, fontSize: 13, fontWeight: 'medium' }}
          />
        }
        right={<Assets.Icon name="icon-x-circle-mono" color={colors.grey400} />}
      />

      <Flex direction="row" justifyContent="flex-end" css={{ padding: '0 24px' }}>
        <NumericSpinner size="small" number={0} onNumberChange={() => {}} />
      </Flex>

      <Spacing size={120} />
      <FixedBottomCTA
        onClick={() => {
          overlay.open(({ isOpen, close }) => {
            return <Toast isOpen={isOpen} close={close} type="warn" message="온도를 선택해주세요" delay={1500} />;
          });
        }}
      >
        5개 45,000원 결제하기
      </FixedBottomCTA>
    </div>
  );
}
