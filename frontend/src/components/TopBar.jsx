import { Menubar } from "primereact/menubar";
import { Navigate, useNavigate } from "react-router-dom";

export default function TopBar()
{
    const navigate=useNavigate();
    const items = [
        {
            label: 'Home',
            icon: 'pi pi-home',
            command: () => navigate('/')
        },
        {
            label: 'Operations',
            icon: 'pi pi-list',
            items: [
                {
                    label: 'Remove Password',
                    icon: 'pi pi-trash',
                    command: ()=> navigate('/decrypt-pdf')
                },
                {
                    label: 'Add Password',
                    icon: 'pi pi-save',
                    command: () => navigate('/encrypt-pdf')
                }
            ]
        }
    ];
    return (
        <>
            <Menubar model={items}/>
        </>
    );
}