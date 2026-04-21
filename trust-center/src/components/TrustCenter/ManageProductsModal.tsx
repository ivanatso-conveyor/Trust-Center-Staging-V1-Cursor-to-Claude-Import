/**
 * ManageProductsModal
 * Step-1 view for "What We Offer": drag-and-drop product order + layout style (Z / Column).
 * Per-row pencil opens UpdateProductModal as step 2 (Back returns to this view).
 * Entry points: per-card hover-pencil in WhatWeOfferSection and RightPanel "Edit Live Content" > Update Products.
 * Figma: Trust Center Vision HQ > Trust Center Designer > Update Products
 */
import { Fragment, useEffect, useMemo, useState, type DragEvent } from 'react';
import { Pencil, X } from 'lucide-react';
import { faGripLines } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { products } from '../../constants/data';
import {
  setWhatWeOfferLayout,
  useWhatWeOfferLayout,
  type WhatWeOfferLayoutStyle,
} from '../../state/whatWeOfferLayout';
import TrustCenterModalBackdrop from './TrustCenterModalBackdrop';
import UpdateProductModal from './UpdateProductModal';

type Props = { onClose: () => void };

export default function ManageProductsModal({ onClose }: Props) {
  const committed = useWhatWeOfferLayout();

  const [draftOrder, setDraftOrder] = useState<string[]>(committed.order);
  const [draftLayout, setDraftLayout] = useState<WhatWeOfferLayoutStyle>(committed.layout);
  const [draggingIndex, setDraggingIndex] = useState<number | null>(null);
  const [dropIndicatorIndex, setDropIndicatorIndex] = useState<number | null>(null);
  const [editingName, setEditingName] = useState<string | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && editingName === null) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose, editingName]);

  const orderedProducts = useMemo(
    () => draftOrder.map((name) => products.find((p) => p.name === name)).filter((p): p is typeof products[number] => Boolean(p)),
    [draftOrder],
  );

  const isDirty =
    draftLayout !== committed.layout ||
    draftOrder.length !== committed.order.length ||
    draftOrder.some((n, i) => n !== committed.order[i]);

  const clearDrag = () => {
    setDraggingIndex(null);
    setDropIndicatorIndex(null);
  };

  const updateDropIndicator = (e: DragEvent, rowIndex: number) => {
    if (draggingIndex === null) return;
    const el = e.currentTarget as HTMLElement;
    const rect = el.getBoundingClientRect();
    const mid = rect.top + rect.height / 2;
    let insertBefore = e.clientY < mid ? rowIndex : rowIndex + 1;
    insertBefore = Math.max(0, Math.min(insertBefore, draftOrder.length));
    if (insertBefore === draggingIndex || insertBefore === draggingIndex + 1) {
      setDropIndicatorIndex(null);
    } else {
      setDropIndicatorIndex(insertBefore);
    }
  };

  const commitReorder = (from: number, insertBefore: number) => {
    const bounded = Math.max(0, Math.min(insertBefore, draftOrder.length));
    if (bounded === from || bounded === from + 1) return;
    setDraftOrder((prev) => {
      const next = prev.slice();
      const [moved] = next.splice(from, 1);
      next.splice(bounded > from ? bounded - 1 : bounded, 0, moved);
      return next;
    });
  };

  const save = () => {
    setWhatWeOfferLayout({ order: draftOrder, layout: draftLayout });
    onClose();
  };

  const editingIndex = editingName
    ? products.findIndex((p) => p.name === editingName)
    : -1;

  return (
    <div className="fixed inset-0 z-[200]">
      <TrustCenterModalBackdrop onClose={onClose} />
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-4">
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="manage-products-title"
          className="pointer-events-auto flex h-[min(680px,92vh)] max-h-[min(680px,92vh)] w-full max-w-xl flex-col overflow-hidden rounded-lg shadow-[0px_10px_20px_0px_rgba(0,0,0,0.1),0px_0px_3px_0px_rgba(0,0,0,0.1)]"
        >
          <header className="flex h-14 shrink-0 items-center gap-5 rounded-t-lg bg-primary-100 pl-6 pr-2 shadow-[inset_0px_-1px_0px_0px_var(--color-primary-400)]">
            <h2
              id="manage-products-title"
              className="min-w-0 flex-1 text-xl font-medium leading-[1.35] text-primary-800"
            >
              Update Products
            </h2>
            <button
              type="button"
              onClick={onClose}
              className="flex h-10 w-10 items-center justify-center rounded text-primary-700 hover:bg-primary-100"
              aria-label="Close"
            >
              <X size={16} strokeWidth={2} aria-hidden />
            </button>
          </header>

          <div className="min-h-0 flex-1 overflow-y-auto bg-white px-6 pt-7 pb-5">
            <div>
              <p className="text-sm font-medium text-primary-800">Layout</p>
              <div
                role="radiogroup"
                aria-label="What We Offer layout"
                className="mt-2 grid grid-cols-2 items-start gap-2"
              >
                <LayoutRadioCard
                  value="z"
                  selected={draftLayout === 'z'}
                  onSelect={setDraftLayout}
                  title="Z formation"
                  description="Reads left to right across rows, top to bottom."
                />
                <LayoutRadioCard
                  value="column"
                  selected={draftLayout === 'column'}
                  onSelect={setDraftLayout}
                  title="Column"
                  description="Fills left column then right."
                />
              </div>
            </div>

            <div className="mt-6">
              <p className="mb-2 text-sm font-medium text-primary-800">Products</p>
              <p className="mb-3 text-sm leading-[1.5] text-primary-700">
                Drag to reorder. Click the pencil to edit a product&rsquo;s details.
              </p>
              <div className="overflow-hidden rounded border border-primary-400 bg-white">
                {orderedProducts.map((product, index) => {
                  const isDragging = draggingIndex === index;
                  const isLast = index === orderedProducts.length - 1;
                  return (
                    <Fragment key={product.name}>
                      {dropIndicatorIndex === index && draggingIndex !== null ? (
                        <div
                          aria-hidden
                          onDragOver={(e) => {
                            e.preventDefault();
                            e.dataTransfer.dropEffect = 'move';
                          }}
                          onDrop={(e) => {
                            e.preventDefault();
                            commitReorder(draggingIndex, index);
                            clearDrag();
                          }}
                          className="mx-2 my-1 h-10 rounded border border-dashed border-primary-500 bg-primary-100/60"
                        />
                      ) : null}
                      <div
                        draggable
                        onDragStart={(e) => {
                          e.dataTransfer.effectAllowed = 'move';
                          e.dataTransfer.setData('text/plain', String(index));
                          setDraggingIndex(index);
                          setDropIndicatorIndex(null);
                        }}
                        onDragOver={(e) => {
                          e.preventDefault();
                          e.dataTransfer.dropEffect = 'move';
                          updateDropIndicator(e, index);
                        }}
                        onDrop={(e) => {
                          e.preventDefault();
                          if (draggingIndex === null) {
                            clearDrag();
                            return;
                          }
                          const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
                          const mid = rect.top + rect.height / 2;
                          const insertBefore = e.clientY < mid ? index : index + 1;
                          commitReorder(draggingIndex, insertBefore);
                          clearDrag();
                        }}
                        onDragEnd={clearDrag}
                        className={`flex select-none items-center gap-3 px-3 py-2.5 transition-shadow ${
                          isLast ? '' : 'border-b border-primary-400'
                        } ${
                          isDragging
                            ? 'relative z-10 cursor-grabbing bg-white shadow-[0_8px_24px_rgba(0,27,40,0.12)] ring-1 ring-primary-400'
                            : 'cursor-grab hover:bg-primary-100'
                        }`}
                      >
                        <span className="shrink-0 text-primary-500" aria-hidden>
                          <FontAwesomeIcon icon={faGripLines} className="h-3.5 w-3.5" />
                        </span>
                        <span className="min-w-0 flex-1 truncate text-sm text-primary-800">{product.name}</span>
                        <button
                          type="button"
                          draggable={false}
                          onClick={() => setEditingName(product.name)}
                          className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded text-primary-600 hover:bg-primary-200 hover:text-primary-800"
                          aria-label={`Edit ${product.name}`}
                        >
                          <Pencil size={12} strokeWidth={2} aria-hidden />
                        </button>
                      </div>
                    </Fragment>
                  );
                })}
                {dropIndicatorIndex === orderedProducts.length && draggingIndex !== null ? (
                  <div
                    aria-hidden
                    onDragOver={(e) => {
                      e.preventDefault();
                      e.dataTransfer.dropEffect = 'move';
                    }}
                    onDrop={(e) => {
                      e.preventDefault();
                      commitReorder(draggingIndex, orderedProducts.length);
                      clearDrag();
                    }}
                    className="mx-2 my-1 h-10 rounded border border-dashed border-primary-500 bg-primary-100/60"
                  />
                ) : null}
              </div>
            </div>
          </div>

          <footer className="flex h-[72px] shrink-0 items-center justify-end gap-2 rounded-b-lg bg-primary-200 px-6 shadow-[0px_-1px_0px_0px_var(--color-primary-400)]">
            <button
              type="button"
              onClick={onClose}
              className="flex h-10 items-center justify-center rounded-[3px] border border-primary-400 bg-white px-5 text-sm font-medium text-primary-700 shadow-[0px_1px_3px_0px_rgba(0,0,0,0.05)] hover:bg-primary-100"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={!isDirty}
              onClick={save}
              className="flex h-10 items-center justify-center rounded-[3px] bg-brand-400 px-5 text-sm font-medium text-white shadow-[0px_2px_5px_0px_rgba(0,0,0,0.1)] hover:bg-brand-600 disabled:cursor-not-allowed disabled:bg-primary-300 disabled:text-primary-500 disabled:shadow-none disabled:hover:bg-primary-300"
            >
              Save
            </button>
          </footer>
        </div>
      </div>
      {editingName !== null && editingIndex >= 0 ? (
        <UpdateProductModal
          productIndex={editingIndex}
          cancelLabel="Back"
          onClose={() => setEditingName(null)}
        />
      ) : null}
    </div>
  );
}

function LayoutRadioCard({
  value,
  selected,
  onSelect,
  title,
  description,
}: {
  value: WhatWeOfferLayoutStyle;
  selected: boolean;
  onSelect: (v: WhatWeOfferLayoutStyle) => void;
  title: string;
  description: string;
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={() => onSelect(value)}
      className={`flex w-full flex-col items-start gap-1.5 rounded border p-3 text-left transition-colors ${
        selected
          ? 'border-brand-400 bg-[color:var(--color-toggle-track)]'
          : 'border-primary-400 bg-white hover:bg-primary-100'
      }`}
    >
      <div className="flex items-center gap-2">
        <LayoutDiagram variant={value} selected={selected} />
        <span className="text-sm font-medium text-primary-800">{title}</span>
      </div>
      <span className="text-xs leading-[1.4] text-primary-700">{description}</span>
    </button>
  );
}

function LayoutDiagram({
  variant,
  selected,
}: {
  variant: WhatWeOfferLayoutStyle;
  selected: boolean;
}) {
  const stroke = selected ? 'var(--color-brand-400)' : 'var(--color-primary-600)';
  const arrowId = `products-layout-arrow-${variant}-${selected ? 'on' : 'off'}`;
  return (
    <svg viewBox="0 0 20 16" width="20" height="16" role="img" aria-hidden className="shrink-0" fill="none">
      <defs>
        <marker id={arrowId} viewBox="0 0 10 10" refX="7" refY="5" markerWidth="4" markerHeight="4" orient="auto-start-reverse">
          <path d="M0,0 L8,5 L0,10 Z" fill={stroke} />
        </marker>
      </defs>
      {variant === 'column' ? (
        <g stroke={stroke} strokeWidth={1.25} strokeLinecap="round">
          <line x1={6} y1={2} x2={6} y2={12} markerEnd={`url(#${arrowId})`} />
          <line x1={14} y1={2} x2={14} y2={12} markerEnd={`url(#${arrowId})`} />
        </g>
      ) : (
        <polyline
          points="3,3 17,3 3,8 17,8 3,13 17,13"
          stroke={stroke}
          strokeWidth={1.25}
          strokeLinecap="round"
          strokeLinejoin="round"
          markerEnd={`url(#${arrowId})`}
        />
      )}
    </svg>
  );
}
