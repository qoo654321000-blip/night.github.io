-- =========================================================================
-- 「動感的美」飲用水製造與箱購配送商城 - 完整資料庫建表與升級 SQL
-- 適用資料庫：Supabase (PostgreSQL)
-- 注意：此檔案為純 SQL 語法，請直接全選複製貼入 Supabase SQL Editor 執行
-- =========================================================================

-- 1. 商行商品資料表 (products)
create table if not exists public.products (
  id text primary key,
  brand text not null default '動感的美',
  name text not null,
  category text not null default 'pure',
  volume_cc integer not null default 600,
  bottles_per_box integer not null default 24,
  spec text not null,
  water_source text default '台灣在地製造・純淨水源',
  water_info text default '',
  price integer not null default 0,
  stock integer not null default 0,
  description text default '',
  tags jsonb not null default '[]'::jsonb,
  image_url text default '',
  active boolean not null default true,
  add_count integer not null default 0,
  reviews jsonb not null default '[]'::jsonb,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- 若舊表已存在，補齊新欄位
alter table public.products
  add column if not exists brand text not null default '動感的美',
  add column if not exists volume_cc integer not null default 600,
  add column if not exists bottles_per_box integer not null default 24,
  add column if not exists water_source text default '台灣在地製造・純淨水源',
  add column if not exists updated_at timestamptz default now();

-- 2. 會員資料表 (members)
create table if not exists public.members (
  id uuid default gen_random_uuid() primary key,
  username text not null unique,
  password text not null,
  name text not null,
  company_name text default '',
  tax_id text default '',
  phone text not null,
  email text not null,
  delivery_area text default '大寮區',
  address text default '',
  elevator text default '一樓平地放置',
  fav_category text default 'charcoal',
  total_boxes_ordered integer not null default 0,
  disabled boolean not null default false,
  created_at timestamptz default now()
);

alter table public.members
  add column if not exists company_name text default '',
  add column if not exists tax_id text default '',
  add column if not exists delivery_area text default '大寮區',
  add column if not exists elevator text default '一樓平地放置',
  add column if not exists fav_category text default 'charcoal',
  add column if not exists total_boxes_ordered integer not null default 0,
  add column if not exists disabled boolean not null default false;

-- 3. 訂購單資料表 (orders)
create table if not exists public.orders (
  order_id text primary key,
  created_at text not null,
  status text not null default '待確認',
  member_username text default '',
  customer_name text not null,
  customer_phone text not null,
  delivery_area text default '',
  address text not null,
  elevator text default '一樓平地放置',
  time_slot text default '不指定 (平日白天皆可)',
  payment text not null default '貨到付款 (現金)',
  payment_status text not null default '未付款',
  trade_no text default '',
  paid_at timestamptz,
  note text default '無',
  items jsonb not null default '[]'::jsonb,
  total_boxes integer not null default 0,
  subtotal integer not null default 0,
  discount integer not null default 0,
  shipping integer not null default 0,
  grand_total integer not null default 0,
  refunded_amount integer not null default 0,
  rma_status text not null default '無退貨',
  updated_at timestamptz default now()
);

alter table public.orders
  add column if not exists member_username text default '',
  add column if not exists delivery_area text default '',
  add column if not exists payment_status text not null default '未付款',
  add column if not exists trade_no text default '',
  add column if not exists paid_at timestamptz,
  add column if not exists refunded_amount integer not null default 0,
  add column if not exists rma_status text not null default '無退貨',
  add column if not exists updated_at timestamptz default now();

-- 4. 退貨與逆物流申請單 (rma_requests)
create table if not exists public.rma_requests (
  id uuid default gen_random_uuid() primary key,
  rma_no text not null unique,
  order_id text not null,
  customer_name text not null,
  customer_phone text not null,
  address text default '',
  reason text not null,
  items jsonb not null default '[]'::jsonb,
  return_boxes integer not null default 0,
  refund_amount integer not null default 0,
  logistics_status text not null default '待派車回收',
  refund_status text not null default '待退款',
  refund_method text not null default '原付款方式退回',
  refund_account text default '',
  refund_trade_no text default '',
  pickup_driver text default '',
  restocked boolean not null default false,
  note text default '',
  created_at text not null,
  picked_up_at timestamptz,
  refunded_at timestamptz,
  updated_at timestamptz default now()
);

alter table public.rma_requests
  add column if not exists refund_method text not null default '原付款方式退回',
  add column if not exists refund_account text default '',
  add column if not exists refund_trade_no text default '',
  add column if not exists pickup_driver text default '',
  add column if not exists picked_up_at timestamptz,
  add column if not exists refunded_at timestamptz;

-- 5. 線上客服與訂單關聯對話表 (support_tickets)
create table if not exists public.support_tickets (
  id text primary key,
  client_key text default '',
  customer_name text not null,
  phone text not null,
  message text not null,
  time text not null,
  admin_reply text default '',
  reply_time text default '',
  created_at timestamptz default now()
);

-- 6. 商行營運設定與優惠規則表 (shop_configs)
create table if not exists public.shop_configs (
  config_key text primary key,
  config_value jsonb not null default '{}'::jsonb,
  updated_at timestamptz default now()
);

-- =========================================================================
-- 7. 自動化觸發器 (Trigger)：逆物流驗收 -> 自動補庫存；完成退款 -> 連動原訂單
-- =========================================================================
create or replace function public.fn_handle_rma_restock_and_order()
returns trigger
language plpgsql
as $$
declare
  item_record jsonb;
  prod_id text;
  ret_qty integer;
begin
  if new.logistics_status = '已收回驗收' and old.restocked = false and new.restocked = false then
    for item_record in select * from jsonb_array_elements(new.items)
    loop
      prod_id := item_record->>'productId';
      ret_qty := coalesce((item_record->>'qty')::integer, 0);
      if prod_id is not null and ret_qty > 0 then
        update public.products
        set stock = stock + ret_qty,
            updated_at = now()
        where id = prod_id;
      end if;
    end loop;

    new.restocked := true;
    new.picked_up_at := coalesce(new.picked_up_at, now());

    update public.orders
    set rma_status = '退貨處理中',
        payment_status = case
          when payment_status = '已付款' then '退款處理中'
          else payment_status
        end,
        updated_at = now()
    where order_id = new.order_id;
  end if;

  if new.refund_status = '已退款' and old.refund_status <> '已退款' then
    new.refunded_at := coalesce(new.refunded_at, now());

    update public.orders
    set refunded_amount = refunded_amount + new.refund_amount,
        rma_status = '已完成退貨',
        payment_status = case
          when (refunded_amount + new.refund_amount) >= grand_total then '已全額退款'
          else '部分退款'
        end,
        updated_at = now()
    where order_id = new.order_id;
  end if;

  return new;
end;
$$;

drop trigger if exists trg_rma_status_sync on public.rma_requests;
create trigger trg_rma_status_sync
  before update on public.rma_requests
  for each row
  execute function public.fn_handle_rma_restock_and_order();

-- =========================================================================
-- 8. 預設初始資料
-- =========================================================================
insert into public.products (id, brand, name, category, volume_cc, bottles_per_box, spec, water_source, water_info, price, stock, description, tags)
values
  ('prod-donggan-288', '動感的美', '動感的美 迷你會議杯水/小瓶水', 'pure', 288, 24, '288cc × 24 瓶 / 箱', '台灣在地純淨水源・RO多重過濾', '輕巧288cc・接待會議活動首選・SGS檢驗合格', 180, 60, '台灣在地生產製造，288cc 輕巧好握不浪費，最適合公司會議接待、補習班、婚宴活動大量箱購。', '["288cc輕巧瓶", "會議活動首選"]'::jsonb),
  ('prod-donggan-600', '動感的美', '動感的美 純淨飲用水 (標準箱)', 'pure', 600, 24, '600cc × 24 瓶 / 箱', '台灣在地製造・多道逆滲透淨化', '600cc 黃金容量・pH 7.2・純淨甘甜', 220, 80, '最暢銷 600cc 整箱規格，日常補水、工地團購、學校社團箱購專車直送，高 CP 值首選。', '["熱銷冠軍", "高CP值"]'::jsonb),
  ('prod-donggan-1500', '動感的美', '動感的美 家庭號大瓶純水', 'pure', 1500, 12, '1500cc × 12 瓶 / 箱', '台灣在地製造・紫外線殺菌純水', '1500cc 大容量・家庭泡茶煮飯必備', 240, 45, '家庭日常囤水、泡茶煮咖啡最佳選擇，免去提水辛苦，專車直接幫您送到家門口。', '["1500cc家庭號", "泡茶首選"]'::jsonb),
  ('prod-jiagili-600', '加吉利', '加吉利 天然地下水體礦泉水', 'mineral', 600, 24, '600cc × 24 瓶 / 箱', '台灣優質地下水體・天然礦物質保留', '地下水體精濾・含天然微量元素・水質檢驗合格', 250, 50, '嚴選台灣優質地下水體精濾製成，保留天然礦物質口感，清甜順口不澀喉。', '["加吉利品牌", "地下水體礦泉水"]'::jsonb),
  ('prod-jiagili-1500', '加吉利', '加吉利 地下水體家庭號礦泉水', 'mineral', 1500, 12, '1500cc × 12 瓶 / 箱', '台灣優質地下水體・深層過濾', '1500cc 大瓶裝・適合居家長期飲用', 270, 35, '加吉利大瓶裝系列，天然地下水體過濾，滿足全家人一整天的健康飲水需求。', '["加吉利品牌", "大瓶更划算"]'::jsonb),
  ('prod-charcoal-600', '動感的美', '動感竹炭深層礦泉水', 'charcoal', 600, 24, '600cc × 24 瓶 / 箱', '台灣高山孟宗竹炭過濾', '孟宗竹炭淨化・pH 7.6・口感回甘', 280, 40, '經高溫活化孟宗竹炭層層過濾，水分子細緻甘甜，商務招待與重視水質客群的最愛。', '["竹炭深層水", "甘甜回甘"]'::jsonb)
on conflict (id) do nothing;

insert into public.shop_configs (config_key, config_value)
values
  ('shop_settings', '{"shopName":"動感的美","shopPhone":"(08) 878-1688","shopHours":"週一至週六 08:30 - 20:30","deliveryRoutes":["大寮區","林園區","東港鎮","枋寮鄉","三地門鄉","恆春鎮"],"paused":false}'::jsonb),
  ('promo_rules', '{"freeShippingMinBoxes":5,"shippingFee":100,"discountEnabled":true,"discountMinBoxes":10,"discountPercent":90}'::jsonb)
on conflict (config_key) do nothing;

-- =========================================================================
-- 9. 權限與 RLS 安全政策設定
-- =========================================================================
grant usage on schema public to anon, authenticated;
grant all on table public.products to anon, authenticated;
grant all on table public.orders to anon, authenticated;
grant all on table public.members to anon, authenticated;
grant all on table public.rma_requests to anon, authenticated;
grant all on table public.support_tickets to anon, authenticated;
grant all on table public.shop_configs to anon, authenticated;

alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.members enable row level security;
alter table public.rma_requests enable row level security;
alter table public.support_tickets enable row level security;
alter table public.shop_configs enable row level security;

drop policy if exists "allow_all_products_temp" on public.products;
create policy "allow_all_products_temp" on public.products for all to anon, authenticated using (true) with check (true);

drop policy if exists "allow_all_orders_temp" on public.orders;
create policy "allow_all_orders_temp" on public.orders for all to anon, authenticated using (true) with check (true);

drop policy if exists "allow_all_members_temp" on public.members;
create policy "allow_all_members_temp" on public.members for all to anon, authenticated using (true) with check (true);

drop policy if exists "allow_all_rma_temp" on public.rma_requests;
create policy "allow_all_rma_temp" on public.rma_requests for all to anon, authenticated using (true) with check (true);

drop policy if exists "allow_all_support_temp" on public.support_tickets;
create policy "allow_all_support_temp" on public.support_tickets for all to anon, authenticated using (true) with check (true);

drop policy if exists "allow_all_configs_temp" on public.shop_configs;
create policy "allow_all_configs_temp" on public.shop_configs for all to anon, authenticated using (true) with check (true);
