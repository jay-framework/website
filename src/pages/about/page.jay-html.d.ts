import {JayElement, RenderElement, RenderElementOptions, JayContract} from "@jay-framework/runtime";
import {SiteHeaderViewState, SiteHeaderRefs, SiteHeaderInteractiveViewState} from "../../components/site-header/site-header.jay-contract";
import {SiteHeader} from "../../components/site-header/site-header";
import {SiteFooterViewState, SiteFooterRefs, SiteFooterInteractiveViewState} from "../../components/site-footer/site-footer.jay-contract";
import {SiteFooter} from "../../components/site-footer/site-footer";

import './page.css';

export interface PageViewState {
  title: string,
  description: string
}


export interface PageElementRefs {
  siteHeader: SiteHeaderRefs,
  siteFooter: SiteFooterRefs
}

export type AboutSlowViewState = Pick<PageViewState, 'title' | 'description'>;

export type AboutFastViewState = {};

export type AboutInteractiveViewState = {};

export type PageElement = JayElement<PageViewState, PageElementRefs>
export type PageElementRender = RenderElement<PageViewState, PageElementRefs, PageElement>
export type PageElementPreRender = [PageElementRefs, PageElementRender]
export type PageContract = JayContract<
    PageViewState,
    PageElementRefs,
    PageSlowViewState,
    PageFastViewState,
    PageInteractiveViewState
>;


export declare function render(options?: RenderElementOptions): PageElementPreRender