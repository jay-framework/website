import {HTMLElementCollectionProxy, HTMLElementProxy, JayContract} from "@jay-framework/runtime";


export interface SiteHeaderViewState {}

export type SiteHeaderSlowViewState = {};

export type SiteHeaderFastViewState = {};

export type SiteHeaderInteractiveViewState = {};


export interface SiteHeaderRefs {
  menuToggle: HTMLElementProxy<SiteHeaderViewState, HTMLInputElement>,
  mobileMenu: HTMLElementProxy<SiteHeaderViewState, HTMLDivElement>
}


export interface SiteHeaderRepeatedRefs {
  menuToggle: HTMLElementCollectionProxy<SiteHeaderViewState, HTMLInputElement>,
  mobileMenu: HTMLElementCollectionProxy<SiteHeaderViewState, HTMLDivElement>
}

export interface SiteHeaderProps {
  jc?: string;
}

export type SiteHeaderContract = JayContract<SiteHeaderViewState, SiteHeaderRefs, SiteHeaderSlowViewState, SiteHeaderFastViewState, SiteHeaderInteractiveViewState, SiteHeaderProps>