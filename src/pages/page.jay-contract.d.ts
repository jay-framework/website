import {HTMLElementCollectionProxy, HTMLElementProxy, JayContract} from "@jay-framework/runtime";


export interface PageViewState {
  title: string,
  description: string
}

export type PageSlowViewState = Pick<PageViewState, 'title' | 'description'>;

export type PageFastViewState = {};

export type PageInteractiveViewState = {};


export interface PageRefs {
  heroWeave: HTMLElementProxy<PageViewState, HTMLDivElement>,
  heroReplay: HTMLElementProxy<PageViewState, HTMLButtonElement>
}


export interface PageRepeatedRefs {
  heroWeave: HTMLElementCollectionProxy<PageViewState, HTMLDivElement>,
  heroReplay: HTMLElementCollectionProxy<PageViewState, HTMLButtonElement>
}

export type PageContract = JayContract<PageViewState, PageRefs, PageSlowViewState, PageFastViewState, PageInteractiveViewState>