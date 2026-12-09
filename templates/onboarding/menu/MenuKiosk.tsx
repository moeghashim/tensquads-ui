"use client";

import {
	Badge,
	Button,
	Card,
	Drawer,
	DrawerBackdrop,
	DrawerClose,
	DrawerContent,
	DrawerDescription,
	DrawerTitle,
	SegmentedControl,
	SegmentedControlIndicator,
	SegmentedControlItem,
	Squadmate,
	Switch,
	SwitchThumb,
} from "@tensquads/ui/react";
import type { Locale } from "@tensquads/ui/schemas";
import { useEffect, useId, useRef, useState } from "react";
import {
	type AllergenId,
	type DietaryRuleId,
	getDynamicItemPhoto,
	getInitialOrderSeeds,
	getMenu,
	type MenuCustomisation,
	type MenuItem,
	type MenuKind,
} from "../data/menus.js";
import {
	addOrderItem,
	buildInitialOrder,
	calculateOrderTotals,
	calculateUnitPrice,
	customisationPriceLabel,
	filterItemsByCategory,
	formatNumber,
	formatSar,
	getExclusionReasons,
	type OrderLineItem,
	type OrderTotals,
	summarizeCustomisation,
	updateOrderQuantity,
} from "./menu-logic.js";

// Exact paths from packages/ui/src/icons/icons.ts
const KIOSK_ICONS = {
	plus: "M8 3v10M3 8h10",
	check: "M3.5 8.5l3 3 6-7",
	close: "M4 4l8 8M12 4l-8 8",
} as const;

function KioskIcon({ name, size = 14 }: { name: keyof typeof KIOSK_ICONS; size?: number }) {
	return (
		<svg
			className="ob-kiosk__icon"
			width={size}
			height={size}
			viewBox="0 0 16 16"
			fill="none"
			stroke="currentColor"
			strokeWidth="1.5"
			strokeLinecap="round"
			strokeLinejoin="round"
			aria-hidden="true"
		>
			<path d={KIOSK_ICONS[name]} />
		</svg>
	);
}

export interface ConfirmedOrder {
	readonly menu: MenuKind;
	readonly lines: readonly OrderLineItem[];
	readonly totals: OrderTotals;
}

export interface MenuKioskProps {
	readonly menu: MenuKind;
	readonly locale?: Locale;
	readonly initialItems?: readonly OrderLineItem[];
	readonly onCheckout?: (order: ConfirmedOrder) => void;
	readonly onPublish?: () => void;
	readonly onStartNewOrder?: () => void;
	readonly className?: string;
}

function getItemById(items: readonly MenuItem[], itemId: string): MenuItem | undefined {
	return items.find((item) => item.id === itemId);
}

export function MenuKiosk({
	menu,
	locale = "en",
	initialItems,
	onCheckout,
	onPublish,
	onStartNewOrder,
	className,
}: MenuKioskProps) {
	const menuDef = getMenu(menu, locale);
	const uid = useId();

	const [category, setCategory] = useState<string>(menuDef.defaultCategory);
	const [lines, setLines] = useState<OrderLineItem[]>(() =>
		initialItems ? [...initialItems] : buildInitialOrder(menuDef, getInitialOrderSeeds(menu)),
	);
	const [activeDietary, setActiveDietary] = useState<DietaryRuleId[]>(() => [
		...(menuDef.defaultDietaryFilters ?? []),
	]);
	const [activeAllergens, setActiveAllergens] = useState<AllergenId[]>([]);
	const [customisingItemId, setCustomisingItemId] = useState<string | null>(null);
	const [draft, setDraft] = useState<MenuCustomisation>({ options: {}, toggles: [] });
	const [confirmedOrder, setConfirmedOrder] = useState<ConfirmedOrder | null>(null);

	const lastTriggerRef = useRef<HTMLElement | null>(null);

	// Reset local state when switching between menus
	const prevMenuRef = useRef<MenuKind>(menu);
	useEffect(() => {
		if (prevMenuRef.current === menu) return;
		prevMenuRef.current = menu;
		const nextMenu = getMenu(menu, locale);
		setCategory(nextMenu.defaultCategory);
		setLines(initialItems ? [...initialItems] : buildInitialOrder(nextMenu, getInitialOrderSeeds(menu)));
		setActiveDietary([...(nextMenu.defaultDietaryFilters ?? [])]);
		setActiveAllergens([]);
		setCustomisingItemId(null);
		setConfirmedOrder(null);
	}, [menu, locale, initialItems]);

	const totals = calculateOrderTotals(lines);
	const visibleItems = filterItemsByCategory(menuDef.items, category);
	const customisingItem = customisingItemId ? (getItemById(menuDef.items, customisingItemId) ?? null) : null;

	const openCustomise = (item: MenuItem, trigger: HTMLElement | null) => {
		lastTriggerRef.current = trigger;
		setDraft({
			options: { ...item.defaults.options },
			toggles: [...item.defaults.toggles],
		});
		setCustomisingItemId(item.id);
	};

	const closeCustomise = () => {
		setCustomisingItemId(null);
	};

	const handleQuickAdd = (item: MenuItem) => {
		setLines((current) => addOrderItem(current, menuDef, item, item.defaults));
	};

	const handleAddCustomised = () => {
		if (!customisingItem) return;
		setLines((current) => addOrderItem(current, menuDef, customisingItem, draft));
		closeCustomise();
	};

	const handleUpdateQuantity = (key: string, delta: number) => {
		setLines((current) => updateOrderQuantity(current, key, delta));
	};

	const toggleDietary = (rule: DietaryRuleId) => {
		setActiveDietary((current) =>
			current.includes(rule) ? current.filter((item) => item !== rule) : [...current, rule],
		);
	};

	const toggleAllergen = (allergen: AllergenId) => {
		setActiveAllergens((current) =>
			current.includes(allergen) ? current.filter((item) => item !== allergen) : [...current, allergen],
		);
	};

	const handlePlaceOrder = () => {
		if (lines.length === 0) return;
		const snapshot: ConfirmedOrder = {
			menu,
			lines: [...lines],
			totals,
		};
		setConfirmedOrder(snapshot);
		onCheckout?.(snapshot);
	};

	const handleStartNew = () => {
		setConfirmedOrder(null);
		setLines(initialItems ? [...initialItems] : buildInitialOrder(menuDef, getInitialOrderSeeds(menu)));
		onStartNewOrder?.();
	};

	const rootClass = ["ob-kiosk", className].filter(Boolean).join(" ");

	if (confirmedOrder) {
		return (
			<section className={rootClass} aria-label={menuDef.ui.orderConfirmed}>
				<Card className="ob-kiosk__receipt-card">
					<div className="ob-kiosk__receipt-head">
						<Squadmate agent="pisa" state="done" size={48} locale={locale} />
						<div className="ob-kiosk__receipt-meta">
							<Badge tone="success" className="ob-kiosk__confirm-badge">
								<KioskIcon name="check" size={12} />
								{menuDef.ui.orderConfirmed}
							</Badge>
							<h2 className="ob-kiosk__title">{menuDef.ui.orderNumber}</h2>
							<p className="ob-kiosk__subtitle">{menuDef.ui.readyIn}</p>
						</div>
					</div>

					<ul className="ob-kiosk__order-list">
						{confirmedOrder.lines.map((line) => {
							const item = getItemById(menuDef.items, line.itemId);
							if (!item) return null;
							const summary = summarizeCustomisation(menuDef, item, line.customisation);
							return (
								<li key={line.key} className="ob-kiosk__order-row">
									<div className="ob-kiosk__order-info">
										<div className="ob-kiosk__order-name">
											{formatNumber(line.quantity, locale)} × {item.name}
										</div>
										{summary ? <div className="ob-kiosk__order-mods">{summary}</div> : null}
									</div>
									<span className="ob-kiosk__order-price ob-kiosk__tabular">
										{formatSar(line.unitPrice * line.quantity, locale)}
									</span>
								</li>
							);
						})}
					</ul>

					<div className="ob-kiosk__totals">
						<div className="ob-kiosk__total-row">
							<span>{menuDef.ui.subtotal}</span>
							<span className="ob-kiosk__tabular">{formatSar(confirmedOrder.totals.subtotal, locale)}</span>
						</div>
						<div className="ob-kiosk__total-row">
							<span>{menuDef.ui.vat}</span>
							<span className="ob-kiosk__tabular">{formatSar(confirmedOrder.totals.vat, locale)}</span>
						</div>
						<div className="ob-kiosk__total-row ob-kiosk__total-row--grand">
							<span>{menuDef.ui.total}</span>
							<span className="ob-kiosk__tabular">{formatSar(confirmedOrder.totals.total, locale)}</span>
						</div>
					</div>

					<div className="ob-kiosk__receipt-actions">
						<Button variant="solid" size="lg" className="ob-kiosk__flex-btn" onClick={onPublish}>
							{menuDef.ui.launchCta}
						</Button>
						<Button variant="outline" size="lg" onClick={handleStartNew}>
							{menuDef.ui.startNew}
						</Button>
					</div>
				</Card>
			</section>
		);
	}

	const customisingPhoto = customisingItem ? getDynamicItemPhoto(customisingItem, draft) : null;
	const customisingPrice = customisingItem ? calculateUnitPrice(menuDef, customisingItem, draft) : 0;

	return (
		<section className={rootClass} aria-label={menuDef.brand}>
			<div className="ob-kiosk__head">
				<div className="ob-kiosk__head-copy">
					<h2 className="ob-kiosk__title">{menuDef.brand}</h2>
					<p className="ob-kiosk__subtitle">{menuDef.subtitle}</p>
				</div>
				<div className="ob-kiosk__seg-scroll">
					<SegmentedControl
						aria-label={menuDef.ui.categoriesLabel}
						value={category}
						onValueChange={(next) => {
							if (next) setCategory(next);
						}}
						className="ob-kiosk__seg"
					>
						<SegmentedControlIndicator />
						{menuDef.categories.map((cat) => (
							<SegmentedControlItem key={cat.id} value={cat.id}>
								{cat.label}
							</SegmentedControlItem>
						))}
						<SegmentedControlItem value="all">{menuDef.ui.allCategories}</SegmentedControlItem>
					</SegmentedControl>
				</div>
			</div>

			{menuDef.dietaryFilters && menuDef.allergenFilters ? (
				<Card className="ob-kiosk__filters">
					<div className="ob-kiosk__filter-rows">
						<fieldset className="ob-kiosk__filter-row" aria-label={menuDef.ui.dietaryHeading}>
							<span className="ob-kiosk__filter-label" aria-hidden="true">
								{menuDef.ui.dietaryHeading}
							</span>
							<div className="ob-kiosk__filter-chips">
								{menuDef.dietaryFilters.map((filter) => {
									const pressed = activeDietary.includes(filter.id);
									return (
										<Button
											key={filter.id}
											type="button"
											size="sm"
											pill
											variant={pressed ? "solid" : "outline"}
											aria-pressed={pressed}
											onClick={() => toggleDietary(filter.id)}
										>
											{filter.label}
										</Button>
									);
								})}
							</div>
						</fieldset>
						<fieldset className="ob-kiosk__filter-row" aria-label={menuDef.ui.allergensHeading}>
							<span className="ob-kiosk__filter-label" aria-hidden="true">
								{menuDef.ui.allergensHeading}
							</span>
							<div className="ob-kiosk__filter-chips">
								{menuDef.allergenFilters.map((filter) => {
									const pressed = activeAllergens.includes(filter.id);
									return (
										<Button
											key={filter.id}
											type="button"
											size="sm"
											pill
											variant={pressed ? "solid" : "outline"}
											aria-pressed={pressed}
											onClick={() => toggleAllergen(filter.id)}
										>
											{filter.label}
										</Button>
									);
								})}
							</div>
						</fieldset>
					</div>
				</Card>
			) : null}

			<div className="ob-kiosk__layout">
				<div className="ob-kiosk__grid">
					{visibleItems.map((item) => {
						const exclusions = getExclusionReasons(item, activeDietary, activeAllergens, menuDef.ui);
						const isExcluded = exclusions.length > 0;
						const firstExclusion = exclusions[0];

						return (
							<article
								key={item.id}
								className={`ob-kiosk-card${isExcluded ? " ob-kiosk-card--excluded" : ""}`}
								data-item-id={item.id}
								data-excluded={isExcluded ? "true" : undefined}
							>
								<div className="ob-kiosk-card__media">
									<img
										src={item.photo.src640}
										srcSet={`${item.photo.src320} 320w, ${item.photo.src640} 640w`}
										sizes="(max-width: 520px) 100vw, (max-width: 960px) 50vw, 420px"
										width={item.photo.width}
										height={item.photo.height}
										alt={item.name}
										loading="lazy"
									/>
									{firstExclusion ? (
										<span className="ob-kiosk-card__photo-badge">
											<Badge tone="danger">{firstExclusion}</Badge>
										</span>
									) : item.badge ? (
										<span className="ob-kiosk-card__photo-badge">
											<Badge tone="success">{item.badge}</Badge>
										</span>
									) : null}
								</div>

								<div className="ob-kiosk-card__body">
									<div className="ob-kiosk-card__top">
										<h3 className="ob-kiosk-card__name">{item.name}</h3>
										<span className="ob-kiosk-card__price ob-kiosk__tabular">
											{formatSar(calculateUnitPrice(menuDef, item, item.defaults), locale)}
										</span>
									</div>
									<p className="ob-kiosk-card__desc">{item.tagline}</p>

									{item.dietary ? (
										<div className="ob-kiosk-card__tags">
											<Badge>{item.categoryLabel}</Badge>
											{item.dietary.allergens.length === 0 ? (
												<Badge tone="success">{menuDef.ui.allergenFree}</Badge>
											) : (
												item.dietary.allergens.map((allergen) => (
													<Badge key={allergen} tone="warning">
														{menuDef.ui.allergenLabels[allergen]}
													</Badge>
												))
											)}
										</div>
									) : null}

									<div className="ob-kiosk-card__actions">
										{item.customisable ? (
											<Button
												type="button"
												variant="soft"
												size="sm"
												className="ob-kiosk__flex-btn"
												aria-label={`${menuDef.ui.customise} ${item.name}`}
												onClick={(event) => openCustomise(item, event.currentTarget)}
											>
												{menuDef.ui.customise}
											</Button>
										) : null}
										<Button
											type="button"
											variant="solid"
											size="sm"
											className="ob-kiosk__flex-btn"
											aria-label={`${menuDef.ui.add} ${item.name}`}
											onClick={() => handleQuickAdd(item)}
										>
											<KioskIcon name="plus" size={13} />
											{menuDef.ui.add}
										</Button>
									</div>
								</div>
							</article>
						);
					})}
				</div>

				<aside className="ob-kiosk__order-aside" aria-label={menuDef.ui.orderSummary}>
					<Card
						title={menuDef.ui.orderSummary}
						count={formatNumber(totals.itemCount, locale)}
						className="ob-kiosk__order-card"
					>
						{lines.length === 0 ? (
							<p className="ob-kiosk__empty">{menuDef.ui.emptyOrder}</p>
						) : (
							<ul className="ob-kiosk__order-list">
								{lines.map((line) => {
									const item = getItemById(menuDef.items, line.itemId);
									if (!item) return null;
									const summary = summarizeCustomisation(menuDef, item, line.customisation);
									return (
										<li key={line.key} className="ob-kiosk__order-row">
											<div className="ob-kiosk__order-info">
												<div className="ob-kiosk__order-name">{item.name}</div>
												{summary ? <div className="ob-kiosk__order-mods">{summary}</div> : null}
											</div>
											<div className="ob-kiosk__qty">
												<button
													type="button"
													className="ob-kiosk__qty-btn"
													aria-label={menuDef.ui.decreaseQty(item.name)}
													onClick={() => handleUpdateQuantity(line.key, -1)}
												>
													−
												</button>
												<span className="ob-kiosk__qty-val ob-kiosk__tabular">
													{formatNumber(line.quantity, locale)}
												</span>
												<button
													type="button"
													className="ob-kiosk__qty-btn"
													aria-label={menuDef.ui.increaseQty(item.name)}
													onClick={() => handleUpdateQuantity(line.key, 1)}
												>
													<KioskIcon name="plus" size={12} />
												</button>
											</div>
										</li>
									);
								})}
							</ul>
						)}

						<div className="ob-kiosk__totals">
							<div className="ob-kiosk__total-row">
								<span>{menuDef.ui.subtotal}</span>
								<span className="ob-kiosk__tabular">{formatSar(totals.subtotal, locale)}</span>
							</div>
							<div className="ob-kiosk__total-row">
								<span>{menuDef.ui.vat}</span>
								<span className="ob-kiosk__tabular">{formatSar(totals.vat, locale)}</span>
							</div>
							<div className="ob-kiosk__total-row ob-kiosk__total-row--grand">
								<span>{menuDef.ui.total}</span>
								<span className="ob-kiosk__tabular">{formatSar(totals.total, locale)}</span>
							</div>
						</div>

						<Button
							type="button"
							variant="solid"
							size="lg"
							className="ob-kiosk__checkout-btn"
							disabled={lines.length === 0}
							onClick={handlePlaceOrder}
						>
							{menuDef.ui.checkout}
						</Button>
					</Card>
				</aside>
			</div>

			<Drawer
				open={customisingItem !== null}
				onOpenChange={(open) => {
					if (!open) closeCustomise();
				}}
			>
				<DrawerBackdrop />
				<DrawerContent className="ob-kiosk-sheet" finalFocus={() => lastTriggerRef.current}>
					{customisingItem && customisingPhoto ? (
						<>
							<div className="ob-kiosk-sheet__hero">
								<img
									src={customisingPhoto.src640}
									srcSet={`${customisingPhoto.src320} 320w, ${customisingPhoto.src640} 640w`}
									sizes="(max-width: 520px) 100vw, 480px"
									width={customisingPhoto.width}
									height={customisingPhoto.height}
									alt={customisingItem.name}
								/>
							</div>

							<div className="ob-kiosk-sheet__head">
								<div>
									<DrawerTitle>{customisingItem.name}</DrawerTitle>
									<DrawerDescription>{customisingItem.tagline}</DrawerDescription>
								</div>
								<span className="ob-kiosk-sheet__price ob-kiosk__tabular">
									{formatSar(customisingPrice, locale)}
								</span>
							</div>

							<div data-slot="drawer-body" className="ob-kiosk-sheet__body">
								{customisingItem.dietary?.note ? (
									<div
										className={`ob-kiosk-sheet__note${
											customisingItem.dietary.allergens.length === 0 &&
											!customisingItem.dietary.containsPork &&
											!customisingItem.dietary.containsAlcohol
												? " ob-kiosk-sheet__note--safe"
												: ""
										}`}
									>
										{customisingItem.dietary.note}
									</div>
								) : null}

								{menuDef.optionGroups.map((group) => {
									const groupLabelId = `${uid}-${group.id}`;
									const currentValue =
										draft.options[group.id] ?? customisingItem.defaults.options[group.id] ?? "";
									return (
										<div key={group.id} className="ob-kiosk-sheet__group">
											<span id={groupLabelId} className="ob-kiosk-sheet__label">
												{group.label}
											</span>
											<div className="ob-kiosk__seg-scroll">
												<SegmentedControl
													aria-labelledby={groupLabelId}
													value={currentValue}
													onValueChange={(next) => {
														if (!next) return;
														setDraft((prev) => ({
															...prev,
															options: { ...prev.options, [group.id]: next },
														}));
													}}
													className="ob-kiosk__seg"
												>
													<SegmentedControlIndicator />
													{group.choices.map((choice) => (
														<SegmentedControlItem key={choice.id} value={choice.id}>
															{customisationPriceLabel(
																menuDef,
																customisingItem,
																{
																	...customisingItem.defaults,
																	options: {
																		...customisingItem.defaults.options,
																		[group.id]: choice.id,
																	},
																},
																choice.label,
																locale,
															)}
														</SegmentedControlItem>
													))}
												</SegmentedControl>
											</div>
										</div>
									);
								})}

								{menuDef.toggles.length > 0 ? (
									<div className="ob-kiosk-sheet__group">
										<span className="ob-kiosk-sheet__label">{menuDef.togglesLabel}</span>
										<div className="ob-kiosk-sheet__toggles">
											{menuDef.toggles.map((toggle) => {
												const checked = draft.toggles.includes(toggle.id);
												const toggleLabel = customisationPriceLabel(
													menuDef,
													customisingItem,
													{
														...customisingItem.defaults,
														toggles: [...customisingItem.defaults.toggles, toggle.id],
													},
													toggle.label,
													locale,
												);
												const toggleId = `${uid}-toggle-${toggle.id}`;
												return (
													<div key={toggle.id} className="ob-kiosk-sheet__toggle-row">
														<label htmlFor={toggleId} className="ob-kiosk-sheet__toggle-text">
															{toggleLabel}
														</label>
														<Switch
															id={toggleId}
															aria-label={toggle.label}
															checked={checked}
															onCheckedChange={(nextChecked) => {
																setDraft((prev) => ({
																	...prev,
																	toggles: nextChecked
																		? prev.toggles.includes(toggle.id)
																			? prev.toggles
																			: [...prev.toggles, toggle.id]
																		: prev.toggles.filter((id) => id !== toggle.id),
																}));
															}}
														>
															<SwitchThumb />
														</Switch>
													</div>
												);
											})}
										</div>
									</div>
								) : null}
							</div>

							<div data-slot="drawer-actions" className="ob-kiosk-sheet__actions">
								<Button
									type="button"
									variant="solid"
									size="lg"
									className="ob-kiosk__flex-btn"
									onClick={handleAddCustomised}
								>
									{menuDef.ui.addToOrder} · {formatSar(customisingPrice, locale)}
								</Button>
								<DrawerClose render={<Button type="button" variant="outline" size="lg" />}>
									{menuDef.ui.cancel}
								</DrawerClose>
							</div>
						</>
					) : null}
				</DrawerContent>
			</Drawer>
		</section>
	);
}
