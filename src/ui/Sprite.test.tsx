// @vitest-environment jsdom
import { describe, it, expect, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { Sprite } from './Sprite';

afterEach(cleanup);

describe('Sprite', () => {
  it('renders an <img> at the conventional sprite path', () => {
    render(<Sprite species="vampire" stage={0} name="Vlad" />);
    const img = screen.getByAltText('Vlad') as HTMLImageElement;
    expect(img.getAttribute('src')).toBe('/sprites/vampire/0.png');
  });

  it('falls back to a placeholder tile when the image fails to load', () => {
    render(<Sprite species="vampire" stage={0} name="Vlad" />);
    fireEvent.error(screen.getByAltText('Vlad'));
    // placeholder uses role=img with the same aria-label
    const ph = screen.getByRole('img', { name: 'Vlad' });
    expect(ph.tagName).toBe('DIV');
    expect(ph.textContent).toContain('🧛');
  });

  it('renders a locked placeholder without attempting the image', () => {
    render(<Sprite species="dragon" stage={0} name="Dragon" locked />);
    const ph = screen.getByRole('img', { name: 'Dragon' });
    expect(ph.textContent).toContain('❔');
    expect(screen.queryByRole('img', { name: 'Dragon' })?.tagName).toBe('DIV');
  });
});
