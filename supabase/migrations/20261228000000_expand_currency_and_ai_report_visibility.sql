-- Expand listing currencies and ensure AI Scout reports have explicit visibility.
-- Safe to apply to projects that already have some or all of these fields.

alter table public.opportunities
  drop constraint if exists opportunities_fee_currency_check;

alter table public.opportunities
  drop constraint if exists opportunities_fee_currency_allowed;

alter table public.opportunities
  add constraint opportunities_fee_currency_allowed
  check (fee_currency in (
    'NGN', 'GHS', 'KES', 'ZAR', 'EGP', 'ETB', 'UGX', 'TZS', 'RWF', 'XOF',
    'MAD', 'DZD', 'TND', 'ZMW', 'XAF',
    'QAR', 'SAR', 'AED', 'KWD', 'BHD', 'JOD',
    'EUR', 'GBP', 'CHF', 'SEK', 'NOK', 'DKK', 'PLN', 'TRY',
    'USD', 'BRL', 'ARS', 'COP', 'MXN', 'CAD',
    'JPY', 'KRW', 'CNY', 'INR', 'AUD', 'NZD'
  ));

alter table public.jobs
  add column if not exists currency text;

update public.jobs
set currency = 'USD'
where currency is null or btrim(currency) = '';

alter table public.jobs
  alter column currency set default 'USD',
  alter column currency set not null,
  drop constraint if exists jobs_currency_check,
  drop constraint if exists jobs_currency_allowed;

alter table public.jobs
  add constraint jobs_currency_allowed
  check (currency in (
    'NGN', 'GHS', 'KES', 'ZAR', 'EGP', 'ETB', 'UGX', 'TZS', 'RWF', 'XOF',
    'MAD', 'DZD', 'TND', 'ZMW', 'XAF',
    'QAR', 'SAR', 'AED', 'KWD', 'BHD', 'JOD',
    'EUR', 'GBP', 'CHF', 'SEK', 'NOK', 'DKK', 'PLN', 'TRY',
    'USD', 'BRL', 'ARS', 'COP', 'MXN', 'CAD',
    'JPY', 'KRW', 'CNY', 'INR', 'AUD', 'NZD'
  ));

alter table public.ai_scout_reports
  add column if not exists is_public boolean not null default false;

update public.ai_scout_reports
set is_public = false
where is_public is null;

alter table public.ai_scout_reports
  alter column is_public set default false,
  alter column is_public set not null;

notify pgrst, 'reload schema';
