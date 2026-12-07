import {JayContract} from "@jay-framework/runtime";


export interface AboutViewState {
  title: string,
  description: string
}

export type AboutSlowViewState = Pick<AboutViewState, 'title' | 'description'>;

export type AboutFastViewState = {};

export type AboutInteractiveViewState = {};

export interface AboutRefs {}

export interface AboutRepeatedRefs {}

export type AboutContract = JayContract<AboutViewState, AboutRefs, AboutSlowViewState, AboutFastViewState, AboutInteractiveViewState>