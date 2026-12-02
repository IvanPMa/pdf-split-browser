import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { LanguageProvider } from '../i18n/LanguageProvider';
import { Dropzone } from './Dropzone';

function renderDropzone(onFile: (file: File) => void, loading = false) {
  return render(
    <LanguageProvider>
      <Dropzone onFile={onFile} loading={loading} />
    </LanguageProvider>,
  );
}

function getFileInput(container: HTMLElement) {
  const input = container.querySelector<HTMLInputElement>('input[type="file"]');
  if (!input) throw new Error('Dropzone file input was not rendered.');
  return input;
}

beforeEach(() => {
  window.history.replaceState({}, '', '/');
});

afterEach(cleanup);

describe('Dropzone', () => {
  it('opens the file picker by click, Enter, and Space', () => {
    const { container } = renderDropzone(vi.fn());
    const input = getFileInput(container);
    const clickPicker = vi.spyOn(input, 'click');
    const dropzone = screen.getByRole('button', {
      name: 'Añadir un documento PDF',
    });

    fireEvent.click(dropzone);
    fireEvent.keyDown(dropzone, { key: 'Enter' });
    fireEvent.keyDown(dropzone, { key: ' ' });

    expect(clickPicker).toHaveBeenCalledTimes(3);
  });

  it('forwards a dropped file once', () => {
    const onFile = vi.fn();
    const { container } = renderDropzone(onFile);
    const file = new File(['%PDF-1.7'], 'dropped.pdf', {
      type: 'application/pdf',
    });

    fireEvent.drop(screen.getByRole('button', { name: 'Añadir un documento PDF' }), {
      dataTransfer: { files: [file] },
    });

    expect(onFile).toHaveBeenCalledOnce();
    expect(onFile).toHaveBeenCalledWith(file);
    expect(container.querySelector('.dropzone')).not.toHaveClass('is-dragging');
  });

  it('forwards picker files once and resets the input so it can be reused', () => {
    const onFile = vi.fn();
    const { container } = renderDropzone(onFile);
    const input = getFileInput(container);
    const first = new File(['first'], 'first.pdf', { type: 'application/pdf' });
    const second = new File(['second'], 'second.pdf', {
      type: 'application/pdf',
    });

    fireEvent.change(input, { target: { files: [first] } });
    expect(onFile).toHaveBeenLastCalledWith(first);
    expect(input.value).toBe('');

    fireEvent.change(input, { target: { files: [second] } });
    expect(onFile).toHaveBeenCalledTimes(2);
    expect(onFile).toHaveBeenLastCalledWith(second);
  });

  it('disables picker and drop interactions while loading', () => {
    const onFile = vi.fn();
    const { container } = renderDropzone(onFile, true);
    const input = getFileInput(container);
    const clickPicker = vi.spyOn(input, 'click');
    const dropzone = screen.getByRole('button', {
      name: 'Añadir un documento PDF',
    });
    const file = new File(['%PDF-1.7'], 'late.pdf', {
      type: 'application/pdf',
    });

    expect(dropzone).toHaveAttribute('aria-disabled', 'true');
    expect(dropzone).toHaveAttribute('aria-busy', 'true');
    expect(dropzone).toHaveAttribute('tabindex', '-1');

    fireEvent.click(dropzone);
    fireEvent.keyDown(dropzone, { key: 'Enter' });
    fireEvent.drop(dropzone, { dataTransfer: { files: [file] } });

    expect(clickPicker).not.toHaveBeenCalled();
    expect(onFile).not.toHaveBeenCalled();
    expect(dropzone).not.toHaveClass('is-dragging');
  });
});
