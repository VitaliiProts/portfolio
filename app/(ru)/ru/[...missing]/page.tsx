import { notFound } from 'next/navigation';

/**
 * Будь-яка невідома адреса під /ru віддає російську 404 з app/(ru)/not-found.
 * Без цього маршруту Next не знаходить збігу й показує global-not-found,
 * який завжди український.
 */
export default function MissingRuPage(): never {
  notFound();
}
