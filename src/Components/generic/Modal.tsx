import { Button, Modal } from 'react-bootstrap'
import type { ReactNode } from 'react'

type Props = {
    show: boolean
    html:ReactNode
    onHide: () => void
    title?: string
    showFooter?: boolean
}

function ModalComponent({ show, html, onHide, title = 'Importante', showFooter = true }: Props) {
    return (
        <Modal show={show} onHide={onHide} centered dialogClassName="app-modal">
            <Modal.Header closeButton>
                <Modal.Title>{title}</Modal.Title>
            </Modal.Header>
            <Modal.Body>
                {html}
            </Modal.Body>
            {showFooter && (
                <Modal.Footer>
                    <Button variant="secondary" onClick={onHide}>Cancelar</Button>
                </Modal.Footer>
            )}
        </Modal>
    )
}

export default ModalComponent