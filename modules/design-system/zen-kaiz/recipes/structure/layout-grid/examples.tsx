'use client';

import { Button } from '@zen/foundation/button/Button';
import { Grid, GridItem, Section } from '@zen/recipes/structure/layout-grid/LayoutGrid';

const Tile = ({ children, tall }: { children: string; tall?: boolean }) => (
  <div className={`flex items-center justify-center rounded-zen-md border zen-border-neutral_pale zen-bg-neutral_flat text-zen-body_sm zen-object-secondary ${tall ? 'h-28' : 'h-16'}`}>{children}</div>
);

/** Section có tiêu đề + nút, thân là lưới thẻ tự lấp (mỗi thẻ ≥ 10rem) */
export function Demo() {
  return (
    <div className="w-[36rem]" data-id="layout-grid-demo">
      <Section
        title="Luồng gần đây"
        description="4 luồng sửa trong 7 ngày"
        actions={<Button size="sm" level="tertiary">Xem tất cả</Button>}
        id="layout-grid-demo-recent"
        dataId="layout-grid-demo-section"
      >
        <Grid minItemWidth="10rem" gap="sm" dataId="layout-grid-demo-grid">
          {['Đăng nhập', 'Giỏ hàng', 'Thanh toán', 'Trả góp'].map((t) => (
            <Tile key={t}>{t}</Tile>
          ))}
        </Grid>
      </Section>
    </div>
  );
}

/** columns 2 · 3 · 4 theo bề rộng khung (không theo màn hình) — khung 20rem về 1 cột */
export function Columns() {
  return (
    <div className="flex flex-col gap-6" data-id="layout-grid-columns">
      {([2, 3, 4] as const).map((c) => (
        <div key={c} className="w-[36rem]">
          <Grid columns={c} gap="sm" dataId={`layout-grid-columns-${c}`}>
            {Array.from({ length: c }, (_, i) => (
              <Tile key={i}>{`${i + 1} / ${c}`}</Tile>
            ))}
          </Grid>
        </div>
      ))}
      <div className="w-80">
        <Grid columns={3} gap="sm" dataId="layout-grid-columns-narrow">
          <Tile>Khung 20rem</Tile>
          <Tile>về 1 cột</Tile>
        </Grid>
      </div>
    </div>
  );
}

/** GridItem span: dashboard 4 cột — thẻ lớn chiếm 2 cột, hàng cuối chiếm cả hàng */
export function Spans() {
  return (
    <div className="w-[36rem]" data-id="layout-grid-spans">
      <Grid columns={4} gap="sm">
        <GridItem span={2}>
          <Tile tall>span 2</Tile>
        </GridItem>
        <Tile tall>1</Tile>
        <Tile tall>1</Tile>
        <GridItem span="full">
          <Tile>span full</Tile>
        </GridItem>
      </Grid>
    </div>
  );
}

/** Nhiều Section liền nhau có kẻ — tiêu đề cấp 3 trong trang đã có h2 */
export function Sections() {
  return (
    <div className="flex w-[32rem] flex-col gap-6" data-id="layout-grid-sections">
      <Section title="Thông tin chung" headingLevel={3} divided>
        <p className="text-zen-body_md zen-object-secondary">Tên dự án, chủ dự án, ngày bắt đầu.</p>
      </Section>
      <Section title="Thành viên" headingLevel={3} divided actions={<Button size="sm" level="tertiary">Mời</Button>}>
        <p className="text-zen-body_md zen-object-secondary">3 người.</p>
      </Section>
    </div>
  );
}
