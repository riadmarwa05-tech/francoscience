/* eslint-disable react/no-unescaped-entities */
"use client";
import React from 'react';
import Link from 'next/link';

export default function ThankYouPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-lg w-full bg-white rounded-3xl shadow-2xl border border-slate-100 p-10 text-center relative overflow-hidden">
        {/* Decorative background elements */}
        <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-b from-blue-50 to-white -z-10"></div>
        <div className="absolute -top-10 -right-10 w-40 h-40 bg-blue-100 rounded-full mix-blend-multiply filter blur-2xl opacity-70"></div>
        <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-cyan-100 rounded-full mix-blend-multiply filter blur-2xl opacity-70"></div>
        
        <div className="mx-auto w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mb-6 shadow-inner">
          <svg className="w-10 h-10 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7"></path>
          </svg>
        </div>
        
        <h1 className="text-4xl font-extrabold text-slate-900 mb-4 tracking-tight font-outfit">Félicitations !</h1>
        
        <p className="text-lg text-slate-600 mb-8 leading-relaxed">
          Votre inscription a été enregistrée avec succès. Nos équipes pédagogiques ont bien reçu les résultats du test de positionnement de votre enfant.
        </p>
        
        <div className="bg-blue-50 rounded-2xl p-6 mb-8 border border-blue-100">
          <h2 className="text-blue-900 font-semibold mb-2 flex items-center justify-center gap-2">
            <svg className="w-5 h-5 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path>
            </svg>
            Et maintenant ?
          </h2>
          <p className="text-blue-800 text-sm">
            Un de nos conseillers pédagogiques FrancoScience va vous contacter très prochainement par téléphone pour vous proposer un programme adapté au niveau de votre enfant et finaliser son inscription.
          </p>
        </div>
        
        <Link 
          href="/" 
          className="inline-block bg-slate-900 hover:bg-slate-800 text-white font-medium px-8 py-3 rounded-xl transition duration-200 shadow-md hover:shadow-lg w-full sm:w-auto"
        >
          Retour à l'accueil
        </Link>
      </div>
    </div>
  );
}
