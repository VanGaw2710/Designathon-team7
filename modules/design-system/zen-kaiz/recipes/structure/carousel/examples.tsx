'use client';

import { useState } from 'react';
import { Carousel } from '@zen/recipes/structure/carousel/Carousel';

const IMGS = [1, 2, 3, 4, 5, 6].map((n) => `/zen/images/${n}.webp`);

/** Ảnh màn hình 1 slide / khung: rê chuột hiện nút 2 mép · chấm vị trí · focus khung rồi ← → */
export function Demo() {
  const [i, setI] = useState(0);
  return (
    <div className="flex w-[30rem] flex-col gap-2" data-id="carousel-demo">
      <Carousel label="Ảnh màn hình luồng Thanh toán" onIndexChange={setI} dataId="carousel-demo-carousel">
        {IMGS.map((src, k) => (
          <img key={src} src={src} alt={`Màn ${k + 1}`} className="aspect-video w-full rounded-zen-md object-cover" draggable={false} />
        ))}
      </Carousel>
      <span className="text-zen-body_sm zen-object-tertiary" data-id="carousel-demo-index">
        onIndexChange: {i}
      </span>
    </div>
  );
}

/** Nhiều slide / khung (16rem, lộ mép slide sau) · nút ở header cạnh tiêu đề */
export function Multi() {
  return (
    <div className="w-[34rem]" data-id="carousel-multi">
      <Carousel label="Luồng gần đây" slideWidth="13rem" gap="sm" controls="header" title="Luồng gần đây" dataId="carousel-multi-carousel">
        {['Đăng nhập', 'Giỏ hàng', 'Thanh toán', 'Trả góp', 'Đổi trả', 'Bảo hành'].map((t, k) => (
          <div key={t} className="flex flex-col gap-2 rounded-zen-md border zen-border-neutral_pale p-2">
            <img src={IMGS[k]} alt="" className="aspect-[4/3] w-full rounded-zen-sm object-cover" draggable={false} />
            <span className="px-1 text-zen-body_sm font-zen-medium zen-object-primary">{t}</span>
          </div>
        ))}
      </Carousel>
    </div>
  );
}
