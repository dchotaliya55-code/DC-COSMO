'use client';
import {createContext,useContext} from 'react';
import type {Entry} from './content';
export const BrandingContext=createContext<Entry|undefined>(undefined);
/** Original supplied artwork; multiply removes its white matte on light shared surfaces. */
export function BrandLogo({footer=false,branding,dark=false}:{footer?:boolean;branding?:Entry;dark?:boolean}){const context=useContext(BrandingContext),brand=branding||context,src=dark?(brand?.logoDark||brand?.logoPrimary):(brand?.logoPrimary);return <a className={'brand-logo'+(footer?' brand-logo-footer':'')} href="/" aria-label="DC COSMO CLINIC home"><img src={src||'/brand/dc-cosmo-full.png'} alt="DC COSMO CLINIC" width="1774" height="467" decoding="async"/></a>;}

export function BrandMark(){const brand=useContext(BrandingContext);return <img className="brand-mark" src={brand?.logoIcon||'/brand/dc-cosmo-icon.png'} alt="" width="100" height="100"/>}
