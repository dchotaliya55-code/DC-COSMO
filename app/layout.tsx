import type {Metadata} from 'next';
import './globals.css';
export const metadata:Metadata={title:'DC COSMO CLINIC — Skin & Hair Care',description:'Explore skin and hair care, products, professional equipment and education at DC COSMO CLINIC. Current listings are demonstration content.'};
export default function Layout({children}:{children:React.ReactNode}){return <html lang="en"><body>{children}</body></html>}
