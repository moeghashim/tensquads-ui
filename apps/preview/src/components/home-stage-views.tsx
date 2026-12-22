import {
	Badge,
	BarChart,
	Bars,
	Button,
	Card,
	PageHeader,
	StatTile,
	Switch,
	SwitchThumb,
	WebsiteBuildFrame,
} from "@tensquads/ui/react";
import { getMenu } from "../../../../templates/onboarding/data/menus";
import { formatSar } from "../copy/home";
import { drinksToday, stageCopy, supplierPrices } from "../copy/home-stage";
import type { Locale } from "../state";
import { StageApproval } from "./home-stage-approval";
import { type StageActions, type StageState, salesPoints } from "./home-stage-state";

export const stageDrinks = (locale: Locale) => getMenu("cafe", locale).items.slice(0, 4);

type ViewProps = { locale: Locale; state: StageState; actions: StageActions };

export function DashboardView({ locale, state, actions }: ViewProps) {
	const copy = stageCopy[locale];
	const dash = copy.dash;
	const drinks = stageDrinks(locale);
	return (
		<div className="hx-dash">
			<div className="hx-head">
				<PageHeader headingLevel={2} title={dash.title} subtitle={dash.sub} actions={<Badge>{copy.demo}</Badge>} />
			</div>
			{dash.stats.map((stat) => (
				<div key={stat.label} className="hx-stat">
					<StatTile
						aria-live="off"
						label={stat.label}
						value={stat.value}
						delta={{ text: stat.delta, tone: "positive" }}
						foot={stat.foot}
					/>
				</div>
			))}
			<div className="hx-chart">
				<Card title={dash.chart}>
					<BarChart locale={locale} label={dash.chart} points={salesPoints(dash.days)} />
				</Card>
			</div>
			<div className="hx-side">
				<div className="hx-approve">
					<StageApproval
						locale={locale}
						id="refund"
						title={copy.refundAction}
						content={copy.refund}
						decision={state.refund}
						onDecide={actions.decideRefund}
					/>
				</div>
				<Card className="hx-top" title={dash.top}>
					<Bars
						locale={locale}
						rows={drinks.map((drink, index) => {
							const cups = drinksToday[index] as number;
							return { label: drink.name, value: cups, display: dash.cups(cups) };
						})}
					/>
				</Card>
			</div>
		</div>
	);
}

export function WebsiteView({ locale }: { locale: Locale }) {
	const copy = stageCopy[locale];
	const web = copy.web;
	return (
		<div className="hx-web">
			<div className="hx-head">
				<PageHeader
					headingLevel={2}
					title={web.title}
					subtitle={web.address}
					actions={<Badge>{copy.demo}</Badge>}
				/>
			</div>
			<div className="hx-frame">
				<WebsiteBuildFrame
					locale={locale}
					frameLocale={locale}
					address={web.address}
					status="building"
					agent="angkor"
					showSteps={false}
					showControls={false}
					sections={[
						{
							id: "hero",
							tag: web.hero.tag,
							tagTone: "discovery",
							title: web.hero.title,
							body: web.hero.body,
							why: web.hero.why,
							state: "done",
							variant: "hero",
						},
						{
							id: "menu",
							tag: web.menu.tag,
							tagTone: "info",
							title: web.menu.title,
							why: web.menu.why,
							state: "done",
							children: (
								<ul className="hx-mini">
									{stageDrinks(locale).map((drink) => (
										<li key={drink.name}>
											<img
												src={drink.photo.src320}
												alt=""
												width={drink.photo.width}
												height={drink.photo.height}
												loading="lazy"
											/>
											<strong>{drink.name}</strong>
											<span>{formatSar(drink.price, locale)}</span>
										</li>
									))}
								</ul>
							),
						},
						{
							id: "visit",
							tag: web.visit.tag,
							title: web.visit.title,
							why: web.visit.why,
							state: "building",
						},
					]}
				/>
			</div>
		</div>
	);
}

export function MenuView({ locale, state, actions }: ViewProps) {
	const copy = stageCopy[locale];
	const menu = copy.menu;
	const drinks = stageDrinks(locale);
	return (
		<div className="hx-menu">
			<div className="hx-head">
				<PageHeader
					headingLevel={2}
					title={menu.title}
					subtitle={menu.onSale(drinks.length - state.soldOut.length)}
					actions={
						<>
							<Badge>{copy.demo}</Badge>
							{state.published && <Badge tone="success">{menu.live}</Badge>}
							<Button
								variant={state.published ? "soft" : "solid"}
								size="sm"
								pill
								onClick={() => actions.publish(!state.published)}
							>
								{state.published ? menu.unpublish : menu.publish}
							</Button>
						</>
					}
				/>
			</div>
			{drinks.map((drink, index) => {
				const onSale = !state.soldOut.includes(index);
				return (
					<div key={drink.name} className="hx-dish" data-sold-out={onSale ? undefined : ""}>
						<Card>
							<img
								src={drink.photo.src640}
								srcSet={`${drink.photo.src320} 320w, ${drink.photo.src640} 640w`}
								sizes={dishSizes}
								alt={drink.name}
								width={drink.photo.width}
								height={drink.photo.height}
							/>
							<div className="hx-dish__copy">
								<strong>{drink.name}</strong>
								<span>{formatSar(drink.price, locale)}</span>
							</div>
							<div className="hx-dish__sale">
								<span aria-hidden="true">{onSale ? menu.available : menu.soldOut}</span>
								<Switch
									checked={onSale}
									onCheckedChange={(checked) => actions.sell(index, checked)}
									aria-label={`${menu.available}: ${drink.name}`}
								>
									<SwitchThumb />
								</Switch>
							</div>
						</Card>
					</div>
				);
			})}
		</div>
	);
}

export const dishSizes = "(max-width: 48rem) 10rem, 13rem";

const oatDrinks = ["matcha", "latte", "cortado"];

/** The evidence beside the chat: what the squad found. */
export function ChatEvidence({ locale }: { locale: Locale }) {
	const copy = stageCopy[locale];
	return (
		<div className="hx-evidence">
			<Card title={copy.suppliers.title}>
				<Bars
					locale={locale}
					rows={copy.suppliers.names.map((name, index) => {
						const price = supplierPrices[index] as number;
						return { label: name, value: price, display: copy.suppliers.price(price) };
					})}
				/>
			</Card>
			<StatTile aria-live="off" label={copy.stock.label} value={copy.stock.value} foot={copy.stock.foot} />
			<Card className="hx-prices" title={copy.newPrices.title}>
				<ul>
					{getMenu("cafe", locale)
						.items.filter((drink) => oatDrinks.includes(drink.id))
						.map((drink) => (
							<li key={drink.id}>
								<img src={drink.photo.src320} alt="" width={drink.photo.width} height={drink.photo.height} />
								<strong>{drink.name}</strong>
								<del>{formatSar(drink.price, locale)}</del>
								<span>{formatSar(drink.price - copy.newPrices.off, locale)}</span>
							</li>
						))}
				</ul>
			</Card>
		</div>
	);
}
