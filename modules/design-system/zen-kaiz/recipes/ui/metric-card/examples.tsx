'use client';

import { useState } from 'react';
import { MetricCard } from '@zen/recipes/ui/metric-card/MetricCard';
import { Button } from '@zen/foundation/button/Button';
import { IconBarChart07Line, IconDroplets01Line, IconLightning01Line, IconUsersLine } from '@zen/foundation/icon/icons';

/* DỰNG — số liệu mock, không phải số thật */
export function Demo() {
  const [sel, setSel] = useState('kwh');
  const [kwh, setKwh] = useState(1250);
  return (
    <div className="flex w-full max-w-2xl flex-col gap-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <MetricCard
          label="Điện mặt trời đã phát"
          value={kwh.toLocaleString('vi-VN')}
          unit="kWh"
          icon={IconLightning01Line}
          tone="accent"
          delta={{ value: '+12%', trend: 'up' }}
          sparkline={[820, 900, 870, 980, 1040, 1120, kwh]}
          selected={sel === 'kwh'}
          onClick={() => setSel('kwh')}
          dataId="mc-kwh"
        />
        <MetricCard
          label="Nước tiêu thụ"
          value="18,4"
          unit="m³"
          icon={IconDroplets01Line}
          tone="positive"
          delta={{ value: '-8%', trend: 'down', positiveIsGood: false }}
          sparkline={[24, 23, 22, 21, 20, 19, 18.4]}
          selected={sel === 'water'}
          onClick={() => setSel('water')}
          dataId="mc-water"
        />
        <MetricCard
          label="Hộ tham gia"
          value="312"
          icon={IconUsersLine}
          progress={62}
          caption="Mục tiêu 500 hộ · DỰNG"
          selected={sel === 'homes'}
          onClick={() => setSel('homes')}
          dataId="mc-homes"
        />
      </div>
      <Button level="secondary" size="sm" className="self-start" onClick={() => setKwh((v) => v + 35)} dataId="mc-demo-add">
        Cập nhật số liệu
      </Button>
    </div>
  );
}

export function Visuals() {
  return (
    <div className="grid w-full max-w-2xl grid-cols-1 gap-3 sm:grid-cols-3">
      <MetricCard label="Rác thải nhựa" value="42" unit="kg" icon={IconBarChart07Line} tone="warning" chart="bar" delta={{ value: '+5%', trend: 'up', positiveIsGood: false }} sparkline={[30, 34, 33, 38, 40, 42]} caption="6 tháng gần nhất" dataId="mc-bad" />
      <MetricCard label="Độ chính xác AI" value="94,2" unit="%" tone="positive" progress={94} delta={{ value: '+1,8 điểm', trend: 'up' }} dataId="mc-ring" />
      <MetricCard label="Phiên hỗ trợ" value="1.024" delta={{ value: '0%', trend: 'flat' }} caption="So với tuần trước" dataId="mc-flat" />
    </div>
  );
}
