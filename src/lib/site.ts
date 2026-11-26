import { getCollection } from 'astro:content';

export const title = 'شباهنگ';
export const issue = 'پاییز ۱۴۰۵';
export const url = (path = '') => `${import.meta.env.BASE_URL.replace(/\/$/, '')}/${path.replace(/^\//, '')}`;
export const pdf = url('media/shabahang.pdf');
export const fa = (value: string | number) => String(value).replace(/[0-9]/g, digit => '۰۱۲۳۴۵۶۷۸۹'[Number(digit)]);
export type Locale = 'fa' | 'en';
export const localUrl = (locale: Locale, path = '') => url(`${locale === 'en' ? 'en/' : ''}${path}`);
export const fields = async (locale: Locale = 'fa') => (await getCollection(locale === 'en' ? 'fields-en' : 'fields')).sort((a,b) => a.data.order - b.data.order);
