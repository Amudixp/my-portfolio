import tecRecruitment from '../assets/images/aboutme/tec-recruitment.webp';
import tecComvis from '../assets/images/aboutme/tec-comvis.webp';
import hmifWispril from '../assets/images/aboutme/hmif-wispril.webp';
import oskmLapangan from '../assets/images/aboutme/oskm-lapangan.webp';
import hmifComvis from '../assets/images/aboutme/hmif-comvis.webp';
import tecComvisMicrosoft from '../assets/images/aboutme/tec-comvis-microsoft.webp';
import itbAsprak from '../assets/images/aboutme/itb-asprak.webp';
import type { ActivityData } from '../types';

/** Static fallback for the About gallery tiles. */
export const activities: ActivityData[] = [
  {
    id: 1,
    category: 'Organization',
    tag: 'LEADERSHIP',
    title: 'Head of Field Division at TEC Recruitment',
    description:
      'Directed field operations and ensured seamless execution of recruitment activities for Techno Entrepreneur Club ITB.',
    image: tecRecruitment,
    date: 'OCT 2024',
  },
  {
    id: 2,
    category: 'Visit',
    tag: 'INDUSTRY VISIT',
    title: 'TEC Company Visit to Blibli',
    description:
      'Explored tech industry insights and startup scaling strategies during an exclusive company visit to Blibli Indonesia.',
    image: tecComvis,
    date: 'NOV 2024',
  },
  {
    id: 3,
    category: 'Event',
    tag: 'EVENT COMMITTEE',
    title: 'Flag Bearer at HMIF Graduation 2025',
    description:
      'Served in the ceremonial flag troop to honor and celebrate the graduating class of Informatics students.',
    image: hmifWispril,
    date: 'JAN 2025',
  },
  {
    id: 4,
    category: 'Event',
    tag: 'CAMPUS EVENT',
    title: 'Field Staff at OSKM ITB 2024',
    description:
      'Ensured the safety and smooth execution of field activities. Coordinated logistics and crowd flow.',
    image: oskmLapangan,
    date: 'AUG 2024',
  },
  {
    id: 5,
    category: 'Visit',
    tag: 'INDUSTRY VISIT',
    title: 'HMIF Company Visit to GoTo',
    description:
      'Gained industry exposure and networking opportunities during a visit to GoTo headquarters with HMIF ITB.',
    image: hmifComvis,
    date: 'DEC 2024',
  },
  {
    id: 6,
    category: 'Visit',
    tag: 'INDUSTRY VISIT',
    title: 'TEC Company Visit to Microsoft',
    description:
      'Discovered enterprise-level technological innovations and professional environments at Microsoft Indonesia.',
    image: tecComvisMicrosoft,
    date: 'FEB 2025',
  },
  {
    id: 7,
    category: 'Organization',
    tag: 'ACADEMIC',
    title: 'Basic Physics Lab Assistant',
    description:
      'Guided first-year students through experimental sessions, evaluated lab reports, and demonstrated practical concepts.',
    image: itbAsprak,
    date: 'SEP 2024',
  },
];
