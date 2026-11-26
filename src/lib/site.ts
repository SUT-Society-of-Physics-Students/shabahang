import { getCollection } from 'astro:content';

export const title = 'شباهنگ';
export const issue = 'پاییز ۱۴۰۵';
export const url = (path = '') => `${import.meta.env.BASE_URL.replace(/\/$/, '')}/${path.replace(/^\//, '')}`;
export const pdf = url('media/shabahang.pdf');
export const fa = (value: string | number) => String(value).replace(/[0-9]/g, digit => '۰۱۲۳۴۵۶۷۸۹'[Number(digit)]);
export const fields = async () => (await getCollection('fields')).sort((a,b) => a.data.order - b.data.order);
