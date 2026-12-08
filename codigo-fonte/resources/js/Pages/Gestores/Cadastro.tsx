import React from 'react';
import { Head } from '@inertiajs/react';
import AppLayout from '@/Layouts/AppLayout';

interface Props {
    auth: any;
}

const PageExemplo = ({ auth }: Props) => {
    return (
        /* CORREÇÃO: Removido 'user' e 'header'. 
           O AppLayout já busca o user via usePage() e o título via prop 'title'.
        */
        <AppLayout title="Gestão">
            <Head title="Gestão - SMC" />

            <div className="space-y-6">
                <div className="bg-white dark:bg-gray-800 overflow-hidden shadow-sm rounded-xl border border-gray-200 dark:border-gray-700">
                    <div className="p-8 text-gray-900 dark:text-gray-100">
                        <h3 className="text-xl font-bold mb-2">Bem-vindo à área de Gestão</h3>
                        <p className="text-gray-500 dark:text-gray-400">
                            Esta tela está conectada à Azure e pronta para ser desenvolvida.
                        </p>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
};

export default PageExemplo;