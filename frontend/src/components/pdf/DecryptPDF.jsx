import { Card } from "primereact/card";
import { FileUpload } from "primereact/fileupload";
import { Password } from "primereact/password";
import { Toast } from "primereact/toast";
import { useRef, useState } from "react";

const apiUrl = import.meta.env.VITE_API_URL;
export default function DecryptPDF() {
    const [password, setPassword] = useState('');
    const [fileName, setFileName] = useState('Choose PDF');
    const toast=useRef(null);
    const showSuccess=()=>{
        toast.current.show({severity:'success', summary: 'Success', detail:'Decrypted', life: 3000});
    }
    const showError = () => {
        toast.current.show({severity:'error', summary: 'Error', detail:'Some error', life: 3000});
    }

    const decryptFile = async (event) => {
        const file = event.files[0];
        const formData = new FormData();
        formData.append('file', file);
        formData.append('password', password);

        try {
            const response = await fetch(`${apiUrl}/api/decrypt`, {
                method: 'POST',
                body: formData,
            });
            if (response.ok) {
                const blob = await response.blob();
                let filename="decrypted.pdf";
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
                a.download = filename || 'decrypted.pdf';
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


    const decrypter=(
        <>
            <FileUpload mode="basic" name="fileencrypt" accept="pdf/*" customUpload uploadHandler={decryptFile} chooseLabel={fileName}/>
        </>
    );
    return (
        <div className='flex justify-content-center flex-wrap'>
            <Toast ref={toast} />
            <Card title="Decrypt PDF" subTitle="Decrypt using Password" className="md:w-25rem">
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
                    {decrypter}
                </div>

            </Card>
        </div>
    );
}