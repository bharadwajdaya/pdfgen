import React, { useRef } from 'react'; 
import { FileUpload } from 'primereact/fileupload';
import { Card } from 'primereact/card';
import { Password } from 'primereact/password';
import { Toast } from 'primereact/toast';
const apiUrl = import.meta.env.VITE_API_URL;
export default function EncryptPDF() {
    const [password, setPassword] = React.useState('');
    const [fileName, setFileName] = React.useState('Choose PDF');
    const toast=useRef(null);
    const showSuccess=()=>{
        toast.current.show({severity:'success', summary: 'Success', detail:'Encrypted', life: 3000});
    }
    const showError = () => {
        toast.current.show({severity:'error', summary: 'Error', detail:'Some error', life: 3000});
    }
    const encryptFile = async (event) => {
        const file = event.files[0];
        const formData = new FormData();
        formData.append('file', file);
        formData.append('password', password);

        try {
            const response = await fetch(`${apiUrl}/api/encrypt`, {
                method: 'POST',
                body: formData,
            });
            if (response.ok) {
                const blob = await response.blob();
                let filename="encrypted.pdf";
                const contentDisposition = response.headers.get("Content-Disposition");
                console.log(contentDisposition);
                if (contentDisposition) 
                {
                    const match = contentDisposition.match(/filename="?([^"]+)"?/);
                    if (match && match[1]) {
                        filename = match[1];
                    }
                }
                const url = window.URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = filename || 'encrypted.pdf';
                document.body.appendChild(a);
                a.click();
                a.remove();
                window.URL.revokeObjectURL(url);
                setPassword('');
                setFileName('Choose PDF');
                showSuccess();
            } else {
                showError();
            }
        } catch (error) {
            console.error('Error uploading file:', error);
        }
    };
    const uploader=(
        <>
            <FileUpload mode="basic" name="fileencrypt" accept="pdf/*" customUpload uploadHandler={encryptFile} chooseLabel={fileName}/>
        </>
    );

    return (
        <div className='flex justify-content-center flex-wrap'>
            <Toast ref={toast} />
            <Card title="Encrypt PDF" subTitle="Protect your PDF with password" className="md:w-25rem">
                <Password 
                    value={password} 
                    onChange={(e) => setPassword(e.target.value)} 
                    toggleMask 
                    feedback={false} 
                    placeholder="Enter Password" 
                    className="w-full mb-3" 
                    inputClassName="w-full"
                />
                <div className="flex mt-3 justify-content-center">
                    {uploader}
                </div>
                
            </Card>
        </div>
        
    )
}
        