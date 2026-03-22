export interface Fragment {
  pos: number;
  text: string;
}

export interface Segment {
  text: string;
  isSecret: boolean;
}

export interface DecodeResult {
  text: string;
  segments: Segment[];
}

export interface ParseResult {
  cover: string;
  fragments: Fragment[];
}

export interface MarkOptions {
  open?: string;
  close?: string;
}
